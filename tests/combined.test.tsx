import {it,expect,vi,afterEach} from 'vitest';
import {render,fireEvent,cleanup} from '@testing-library/react';
import {Assistant} from '../src/components/assistant';
import {passportAnswer} from '../src/lib/passport-fee';
import {featureAnswer} from '../src/lib/special';
import {flag,mismatch} from '../src/lib/report-policy';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it.each([
 ['passport fee koto taka?','৳৪,০২৫','bn'],
 ['express passport fee koto?','৳১০,৩৫০','bn'],
 ['joruri passport korte koto taka lagbe?','৳১০,৩৫০','bn'],
 ['What is the fee for a 64-page 10-year express passport including VAT in Bangladesh?','৳10,350','en'],
 ['How much does a 48-page, five-year regular passport cost?','৳4,025','en'],
 ['দ্রুত পাসপোর্ট ফি কত?','৳১০,৩৫০','bn'],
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
 expect(a.language).toBe('bn');
 expect(a.answer).toMatch(/৳৫০.*৳১০০/);
 expect(a.sources[0].url).toContain('gov.bd');
 expect(featureAnswer(q,'en')?.answer).toMatch(/৳50.*৳100/);
});
it('keeps live counts distinct from Savar demo values',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,json:async()=>({real:{n:0},info:{fee:50}})})));
 const view=render(<Assistant/>);
 const field=view.container.querySelector('textarea')!;
 fireEvent.change(field,{target:{value:'Savar e jonmo nibondhon songsodhon e asol khoroch koto?'}});
 fireEvent.submit(field.closest('form')!);
 await view.findByText(/সরকারি ফি ৳৫০.*ডেমো মধ্যক ৳১০০.*প্রতিবেদন ০/);
});
it('checks broker-heavy costs and totals',()=>{
 expect(flag(150,[50,0,0,100,0],50,100)).toBe('red');
 expect(mismatch(50000,[50,0,0,49950,0])).toBe(false);
 expect(mismatch(50000,[50,0,0,50000,0])).toBe(true);
});
