import {afterEach,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,cleanup,waitFor} from '@testing-library/react';
import {highlightItems,compareProof,searchProof,proofDocuments,meritDocument,documentPair} from '../src/lib/proof';
import {conditionMatches,caseTasks,taskAvailability,caseTaskToken,bundledCaseReferences,casePack,restoreCase,caseKey,caseReferences} from '../src/lib/case-plan';
import {baseEvidence} from '../src/lib/guided';
import {CaseWorkspace} from '../src/components/case-workspace';
import {RecoveryGuide} from '../src/components/recovery-guide';
import {runEvaluation} from '../src/lib/evaluation';
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals()});
it('highlights only matched PDF spans, including a passage split over two items',()=>{
 expect(highlightItems(['A student','requires 30','credits in total'],'requires 30 credits')).toEqual([1,2]);
 expect(highlightItems(['No supporting text'],'guaranteed approval')).toEqual([]);
 expect(highlightItems(['30 credits','30 credits'],'30 credits')).toEqual([0,1]);
 expect(highlightItems(['hello'],'')).toEqual([]);
});
it('keeps citations on their source page and flags partial scanned comparisons',()=>{
 const a=[{page:4,text:'A unique source sentence',searchable:true}],b=[{page:1,text:'A different source sentence',searchable:true},{page:2,text:'',searchable:false}];
 expect(searchProof(a,'unique')[0]).toEqual({page:4,quote:'A unique source sentence'});
 const result=compareProof(a,b);expect(result.unreadable).toBe(true);expect(result.leftOnly[0].page).toBe(4);expect(result.rightOnly[0].page).toBe(1);
});
it('does not infer programme, credit load or eligibility when answers are missing',()=>{
 expect(conditionMatches(['merit'],{completed:'100'})[0].state).toBe('unknown');
 expect(conditionMatches(['merit'],{program:'ug',completed:'29'})[0].state).toBe('action');
 expect(conditionMatches(['merit'],{program:'ug',completed:'30'})[0].state).toBe('matched');
 expect(conditionMatches(['merit'],{program:'ug',completed:'NaN'})[0].state).toBe('unknown');
 expect(conditionMatches(['merit'],{program:'pg',completed:'10',total:'0'})[0].state).toBe('unknown');
 expect(conditionMatches(['merit'],{program:'pg',completed:'9',total:'36'})[0].state).toBe('matched');
 expect(conditionMatches(['merit'],{program:'law',current:'14',previous:'15'})[1].state).toBe('action');
 expect(conditionMatches(['merit'],{program:'pharmacy',current:'18',previous:'18'})[1].state).toBe('matched');
});
it('deduplicates shared tasks, enforces dependencies and invalidates tasks on an evidence change',()=>{
 const a={identity:'yes'},refs=bundledCaseReferences(),tasks=caseTasks(['passport','study'],a);
 expect(tasks.filter(t=>t.id==='details')).toHaveLength(1);expect(tasks.find(t=>t.id==='identity')?.uses).toEqual(['passport','study']);
 const checked={details:caseTaskToken(tasks[0],a,refs),identity:caseTaskToken(tasks.find(t=>t.id==='identity')!,a,refs)};
 expect(taskAvailability(tasks,checked,a,refs,[]).find(s=>s.task.id==='identity')?.done).toBe(true);
 expect(taskAvailability(tasks,checked,a,refs,['passport-identity']).find(s=>s.task.id==='identity')?.done).toBe(false);
 expect(taskAvailability(tasks,checked,a,refs,['passport-identity']).find(s=>s.task.id==='visit')?.blocked).toBe(true);
 expect(taskAvailability(tasks,checked,{identity:'no'},refs,[]).find(s=>s.task.id==='identity')?.done).toBe(false);
});
it('ties a document-dependent plan to the archived hash and published review version',()=>{
 const before=caseReferences(baseEvidence,[]);const pair=documentPair(meritDocument,'58ea433bb238513240bdb3c5');
 const after=caseReferences(baseEvidence,[{pair,left:meritDocument,right:'58ea433bb238513240bdb3c5',version:1,relation:'different_scope',note:'Reviewed scope fixture',reviewedAt:'2026-12-07'}]);
 expect(before['doc:'+meritDocument].version).not.toBe(after['doc:'+meritDocument].version);
 expect(before['passport-identity'].version).toBe(after['passport-identity'].version);
});
it('exports escaped, source-linked questions and rejects broken saved plans',()=>{
 expect(restoreCase('{')).toBeNull();expect(restoreCase('{"version":1,"goals":[],"answers":[]}')).toBeNull();
 const html=casePack(['merit'],{}, {},bundledCaseReferences(),[],false,['<img onerror=evil>'],'<script>evil()</script>','https://janun.example');
 expect(html).not.toContain('<script>');expect(html).toContain('&lt;script&gt;');expect(html).toContain('https://janun.example/proof?');expect(html).toContain('not approval or a complete eligibility determination');
});
it('saves and restores a case plan through the normal UI',async()=>{
 vi.stubGlobal('fetch',vi.fn(async(url:string)=>({ok:true,json:async()=>url.includes('source-revisions')?{sources:baseEvidence.filter(s=>!s.demo).map(source=>({source}))}:{decisions:[]}})));
 const view=render(<CaseWorkspace/>);
 await screen.findByText('Published source and document reviews checked');
 fireEvent.click(screen.getByLabelText('Study-abroad preparation'));
 fireEvent.click(screen.getByLabelText('Review name and birth details once across your selected preparations.'));
 await waitFor(()=>expect(JSON.parse(localStorage.getItem(caseKey)||'{}').goals).toEqual(['passport','study']));
 view.unmount();render(<CaseWorkspace/>);await screen.findByText('Published source and document reviews checked');
 expect((screen.getByLabelText('Review name and birth details once across your selected preparations.') as HTMLInputElement).checked).toBe(true);
});
it('keeps recovery notes editable in memory and clears drafts when the issue changes',()=>{
 render(<RecoveryGuide/>);fireEvent.change(screen.getByLabelText('Office wording or your note (optional)'),{target:{value:'Please clarify the requested copy.'}});
 fireEvent.click(screen.getByRole('button',{name:'Create an editable question draft'}));
 expect((screen.getByLabelText('Review and edit before using') as HTMLTextAreaElement).value).toContain('Please clarify');
 fireEvent.change(screen.getByLabelText('What needs clarification?'),{target:{value:'payment'}});
 expect(screen.queryByLabelText('Review and edit before using')).toBeNull();expect(screen.getByText('Can the office confirm the payment reference before I pay again?')).toBeTruthy();
 expect(localStorage.length).toBe(0);
});
it('executes the public regression scenarios without an AI provider',()=>{const results=runEvaluation();expect(results).toHaveLength(21);expect(results.filter(r=>!r.passed)).toEqual([]);expect(proofDocuments.some(d=>d.id===meritDocument)).toBe(true)});
it('preserves shared detail checks when unrelated academic answers change',()=>{
 const refs=bundledCaseReferences(),task=caseTasks(['passport','merit'],{})[0];
 expect(caseTaskToken(task,{identity:'yes',completed:'30'},refs)).toBe(caseTaskToken(task,{identity:'yes',completed:'40'},refs));
 expect(caseTaskToken(task,{identity:'yes'},refs)).not.toBe(caseTaskToken(task,{identity:'no'},refs));
});
it('shows affected saved case tasks after a published source update and requires acknowledgement',async()=>{
 const refs=bundledCaseReferences(),answers={identity:'yes'},tasks=caseTasks(['passport'],answers),identity=tasks.find(t=>t.id==='identity')!;
 localStorage.setItem(caseKey,JSON.stringify({version:1,goals:['passport'],answers,checked:{details:caseTaskToken(tasks[0],answers,refs),identity:caseTaskToken(identity,answers,refs)},baseline:refs}));
 vi.stubGlobal('fetch',vi.fn(async(url:string)=>({ok:true,json:async()=>url.includes('source-revisions')?{sources:baseEvidence.filter(s=>!s.demo).map(source=>({source:source.id==='passport-identity'?{...source,revision:'review-2'}:source}))}:{decisions:[]}})));
 render(<CaseWorkspace/>);expect(await screen.findByText('Your saved plan needs an evidence review.')).toBeTruthy();
 const box=screen.getByLabelText('Prepare the identity-record details for the form.') as HTMLInputElement;expect(box.checked).toBe(false);expect(box.disabled).toBe(true);
 fireEvent.click(screen.getByRole('button',{name:'I reviewed this change'}));await waitFor(()=>expect(box.disabled).toBe(false));expect(box.checked).toBe(false);
});
