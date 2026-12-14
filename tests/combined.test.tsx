import {it,expect,vi,afterEach} from 'vitest';
import {render,fireEvent,cleanup} from '@testing-library/react';
import {Assistant} from '../src/components/assistant';
import {passportAnswer} from '../src/lib/passport-fee';
import {featureAnswer} from '../src/lib/special';
import {flag,mismatch} from '../src/lib/report-policy';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it.each([
 ['passport fee koto taka?','৳4,025','banglish'],
 ['express passport fee koto?','৳6,325','banglish'],
 ['joruri passport korte koto taka lagbe?','৳6,325','banglish'],
 ['What is the fee for a 64-page 10-year express passport including VAT in Bangladesh?','৳10,350','en'],
 ['How much does a 48-page, five-year regular passport cost?','৳4,025','en'],
 ['দ্রুত পাসপোর্ট ফি কত?','৳৬,৩২৫','bn'],
 ['৪৮ পৃষ্ঠা ৫ বছর জরুরি পাসপোর্ট ফি','৳৬,৩২৫','bn']
])('routes %s to matching domestic rows',(q,fee,lang)=>{
 const a=passportAnswer(q,'auto')!;
 expect(a.language).toBe(lang);
 expect(a.answer.startsWith(fee)).toBe(true);
 expect(a.answer).not.toContain('$');
 expect(a.sources[0].url).toContain('epassport.gov.bd');
});
it.each(['jonmo nibondhon songsodhon korte koto taka?','জন্ম নিবন্ধন সংশোধন করতে কত টাকা লাগে?'])('matches the language for %s',q=>{
 const a=featureAnswer(q,'auto')!;
 const roman=q.startsWith('jonmo');
 expect(a.language).toBe(roman?'banglish':'bn');
 expect(a.answer).toMatch(roman?/৳50.*৳100/:/৳৫০.*৳১০০/);
 expect(a.sources[0].url).toContain('gov.bd');
 expect(featureAnswer(q,'en')?.answer).toMatch(/৳50.*৳100/);
});
it('keeps live counts distinct from Savar demo values',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,json:async()=>({real:{n:0},info:{fee:50}})})));
 const view=render(<Assistant/>);
 const field=view.container.querySelector('textarea')!;
 fireEvent.change(field,{target:{value:'Savar e jonmo nibondhon songsodhon e asol khoroch koto?'}});
 fireEvent.submit(field.closest('form')!);
 await view.findByText(/Sarkari fee ৳50.*Demo moddhyok ৳100.*asol report 0/);
});
it('checks broker-heavy costs and totals',()=>{
 expect(flag(150,[50,0,0,100,0],50,100)).toBe('red');
 expect(mismatch(50000,[50,0,0,49950,0])).toBe(false);
 expect(mismatch(50000,[50,0,0,50000,0])).toBe(true);
});
it.each([
 ['jomi namjari korte total koto taka lagbe?', '৳1,170'],
 ['namjari fee koto?', '৳1,170'],
 ['nid correction fee koto?', '৳230'],
 ['family card pete koto taka lagbe?', '৳0'],
 ['jonmo nibondhon total koto?', '৳0']
])('leads with a dated government fee for %s',(q,amount)=>{
 const a=featureAnswer(q,'auto')!;
 expect(a.answer.startsWith(amount)).toBe(true);
 expect(a.language).toBe('banglish');
 expect(a.sources[0].url).toContain('.gov.bd/');
 expect(a.sources[0].checked_at).toBeTruthy();
});
it('orders express variants, respects language overrides and avoids invented fees',()=>{
 const express=passportAnswer('express passport fee koto?','auto')!;
 expect(express.answer).toMatch(/^৳6,325[\s\S]*৳10,350/);
 expect(featureAnswer('নামজারি করতে কত টাকা লাগবে?', 'auto')?.answer).toMatch(/^৳১,১৭০.*২০.*৫০.*১,১০০/);
 expect(featureAnswer('namjari fee koto?', 'en')?.answer).toContain('court fee');
 expect(featureAnswer('namjari fee koto?', 'bn')?.answer).toContain('কোর্ট ফি');
 for(const q of ['TCB card fee koto?', 'krishok card total koto?'])expect(featureAnswer(q,'auto')?.answer).toContain('nishchit noy');
});
