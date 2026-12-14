import {DemoMode} from '../src/components/report-demos';
import {afterEach,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,cleanup,waitFor} from '@testing-library/react';
import {PreparationWorkspace as Planner} from '../src/components/preparation-workspace';
import {DocumentCompare} from '../src/components/document-compare';
import {compareDocumentField,preparationPack,preparationTasks,readPreparation,preparationKey} from '../src/lib/preparation';
import type {DemoService} from '../src/lib/demo';
const service={id:'s1',slug:'birth',name_en:'Birth registration',name_bn:'জন্ম নিবন্ধন',category:'identity',documents:['Supporting record'],steps:[],official_url:'https://example.gov.bd',sources:[],notes:[],scope:'Local office',verification_status:'needs_review',search_text:'birth registration'} as unknown as DemoService;
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals()});
it('preserves meaningful name differences while normalizing spaces, case and Bengali digits',()=>{
 expect(compareDocumentField(' Demo   Citizen ','demo citizen')).toBe('matches');
 expect(compareDocumentField('১২৩','123')).toBe('matches');
 expect(compareDocumentField('Demo Citizen','Demo Citzen')).toBe('differs');
 expect(compareDocumentField('','Demo Citizen')).toBe('missing');
});
it('rejects corrupt saved data and safely escapes exported content',()=>{
 expect(readPreparation('{')).toBeNull();
 expect(readPreparation('{"version":1,"goal":"x","services":[null]}')).toBeNull();
 const plan={version:1 as const,goal:'<script>alert(1)</script>',area:'',services:[service],checked:{},savedAt:'2026-12-05'};
 expect(readPreparation(JSON.stringify(plan))?.services[0].slug).toBe('birth');
 const html=preparationPack(plan,false);
 expect(html).not.toContain('<script>');expect(html).toContain('&lt;script&gt;');expect(html).toContain('https://example.gov.bd');
 expect(preparationTasks([service])).toHaveLength(2);
});
it('adds a service through the normal workspace entry, persists tasks and restores after remount',async()=>{
 vi.stubGlobal('fetch',vi.fn(async(url:string)=>({ok:true,json:async()=>url.includes('/categories')?[]:url.includes('/services?')?{items:[service],total:1}:service})));
 const view=render(<Planner/>);
 fireEvent.click(await screen.findByRole('button',{name:'Add'}));
 fireEvent.click(await screen.findByLabelText('Supporting record'));
 await waitFor(()=>expect(readPreparation(localStorage.getItem(preparationKey))?.checked['birth:document:0']).toBe(true));
 view.unmount();render(<Planner/>);
 await waitFor(()=>expect((screen.getByLabelText('Supporting record') as HTMLInputElement).checked).toBe(true));
});
it('compares a fictional mismatch and clears all fields',()=>{
 render(<DemoMode.Provider value><DocumentCompare/></DemoMode.Provider>);fireEvent.click(screen.getByRole('button',{name:'Try a fictional example'}));
 expect(screen.getByText('Details differ — check the originals')).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'Clear all details'}));
 expect(screen.queryByText('Your comparison')).toBeNull();
});
