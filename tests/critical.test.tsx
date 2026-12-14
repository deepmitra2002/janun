import {afterEach,expect,it,vi} from 'vitest';
import {fireEvent,render,screen,cleanup} from '@testing-library/react';
import {Assistant} from '../src/components/assistant';
import {passportAnswer} from '../src/lib/passport-fee';
import {groupSources} from '../src/lib/citizen-sources';
import {workflowSlug} from '../src/lib/service-search';
import {compareClaim} from '../src/lib/check';
import {citizenService} from '../src/lib/citizen-list';
import type {Detail} from '../src/lib/api';
const q='ই-পাসপোর্টের সাধারণ ফি কত টাকা?';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it.each([q,'passport fee koto','e-passport regular fee','পাসপোর্ট করতে কত টাকা লাগবে?'])('routes %s to the official fee table',question=>{
 const result=passportAnswer(question,'bn')!;
 expect(result.answer).toContain('৳৪,০২৫');
 expect(result.answer).toContain('ভ্যাটসহ');
 expect(result.sources).toHaveLength(1);
 expect(result.sources[0].url).toMatch(/epassport.gov.bd\/instructions\/passport-fees/);
 expect(workflowSlug(question)).toBe('team-nafiew-janun-pass-001');
});
it('does not silently apply the domestic regular fee to other requests',()=>{
 for(const prompt of ['job fee','passport express fee','passport fee 64 pages','lost passport cost','পাসপোর্ট নবায়ন ফি'])expect(passportAnswer(prompt,'bn')).toBeNull();
});
it('keeps the conditions for the quoted claim without supporting a contrary claim',()=>{
 const s={slug:'team-nafiew-janun-pass-001'} as Detail;
 expect(compareClaim('ই-পাসপোর্টের সাধারণ ফি ৪,০২৫ টাকা',s,true,false).conditional).toBe(true);
 expect(compareClaim('জরুরি পাসপোর্টের ফি ৪,০২৫ টাকা',s,true,false).conditional).toBe(false);
});
it('groups a domain once while retaining distinct pages',()=>{
 const list=groupSources(['https://www.orgbdr.gov.bd/a/','http://orgbdr.gov.bd/a?utm_source=test','https://orgbdr.gov.bd/b'].map(url=>({id:url,url,title:'Registrar'})));
 expect(list).toHaveLength(1);expect(list[0].pages).toHaveLength(2);
});
it('filters internal records',()=>{
 expect(['national-service-directory','ministry-directorate-directory','team-tammam-job-007','team-tammam-job-011','e-mutation-application'].filter(slug=>citizenService({slug}))).toEqual(['e-mutation-application']);
});
it('sends the typed question without falling through to unrelated job results',async()=>{
 const fetch=vi.fn();vi.stubGlobal('fetch',fetch);
 const {container}=render(<Assistant/>);
 fireEvent.change(screen.getByRole('textbox'),{target:{value:q}});
 fireEvent.submit(container.querySelector('form')!);
 expect(await screen.findByText(/৪,০২৫/)).toBeTruthy();
 expect(container.querySelectorAll('a[href*="epassport.gov.bd"]')).toHaveLength(1);
 expect(container.querySelector('a[href*="bdnews24"]')).toBeNull();
 expect(fetch).not.toHaveBeenCalled();
});
