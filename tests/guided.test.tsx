import {afterEach,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,cleanup,waitFor} from '@testing-library/react';
import {GuidedPreparation} from '../src/components/guided-preparation';
import {baseEvidence,guidedQuestions,guidedTasks,visibleAnswers,taskRevision,changedSources,restoreGuided,guidedKey} from '../src/lib/guided';
import {labelledFields,validateDocument} from '../src/lib/document-extraction';
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals()});
it('branches between new applications, reissue and identity checks without retaining hidden answers',()=>{
 expect(guidedQuestions({})).toHaveLength(1);
 expect(guidedQuestions({application:'new'}).map(q=>q.id)).not.toContain('changes');
 expect(guidedQuestions({application:'reissue',identity:'yes'}).map(q=>q.id)).toEqual(['application','identity','matching','changes','employment']);
 expect(visibleAnswers({application:'new',identity:'no',matching:'yes',changes:'yes'})).toEqual({application:'new',identity:'no'});
 expect(guidedTasks({application:'new',identity:'yes',matching:'yes',employment:'no'}).map(t=>t.id)).toEqual(['identity']);
});
it('invalidates a completed task when its answer branch or evidence revision changes',()=>{
 const answers={application:'new',identity:'yes'},task=guidedTasks(answers)[0],source=baseEvidence[0];
 const checked=taskRevision(task,answers,source);
 expect(taskRevision(task,answers,{...source,revision:'v2'})).not.toBe(checked);
 expect(taskRevision(guidedTasks({...answers,identity:'no'})[0],{...answers,identity:'no'},source)).not.toBe(checked);
 expect(changedSources({[source.id]:source.revision},[{...source,revision:'v2'}])).toHaveLength(1);
 expect(restoreGuided('{')).toBeNull();
});
it('restores progress then blocks affected tasks until a source update is acknowledged',async()=>{
 let sources=baseEvidence.filter(s=>!s.demo).map(source=>({source}));
 vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,json:async()=>({sources})})));
 const view=render(<GuidedPreparation/>);
 fireEvent.click(screen.getByLabelText('First passport'));
 const checkbox=await screen.findByLabelText('Confirm the applicable identity record with the passport office.');
 fireEvent.click(checkbox);
 await waitFor(()=>expect(JSON.parse(localStorage.getItem(guidedKey)||'{}').checked.identity).toBeTruthy());
 view.unmount();sources=sources.map(item=>item.source.id==='passport-identity'?{source:{...item.source,revision:'review-2',quote:'Reviewed fixture excerpt'}}:item);
 render(<GuidedPreparation/>);
 expect(await screen.findByText('A saved requirement has changed.')).toBeTruthy();
 const restored=screen.getByLabelText('Confirm the applicable identity record with the passport office.') as HTMLInputElement;
 expect(restored.checked).toBe(false);expect(restored.disabled).toBe(true);
 fireEvent.click(screen.getByRole('button',{name:'I reviewed this update'}));
 await waitFor(()=>expect(restored.disabled).toBe(false));expect(restored.checked).toBe(false);
});
it('extracts labelled dates in both digit sets and rejects invalid dates and unsupported files',()=>{
 expect(labelledFields('Full name: Demo Citizen\nDate of birth: 15/01/2000\nParent name: Demo Parent')).toEqual({name:'Demo Citizen',birthDate:'2000-01-15',parent:'Demo Parent'});
 expect(labelledFields('নাম: রাফি\nজন্ম তারিখ: ১৫/০১/২০০০').birthDate).toBe('2000-01-15');
 expect(labelledFields('DOB: 31/02/2000').birthDate).toBe('');
 expect(()=>validateDocument(new File(['hi'],'unsafe.exe'))).toThrow();
 expect(()=>validateDocument({name:'large.pdf',size:10_000_001} as File)).toThrow();
});
