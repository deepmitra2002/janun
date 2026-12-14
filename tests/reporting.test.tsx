import {it,expect,afterEach} from 'vitest';
import {render,cleanup} from '@testing-library/react';
import {verdictText,claims,visible,forCell,queue,median} from '../src/lib/report-examples';
import {DemoMode,ReportExamples,RealityExamples} from '../src/components/report-demos';
import {passportAnswer,passportId} from '../src/lib/passport-fee';
import {compareClaim} from '../src/lib/check';
import type {Detail} from '../src/lib/api';
afterEach(cleanup);
it('preserves the approved Savar cell and keeps the queue separate',()=>{
 expect(forCell('birth','savar')).toHaveLength(12);expect(forCell('passport','savar')).toHaveLength(12);expect(forCell('birth','dhaka')).toHaveLength(0);
 expect([median('amount'),median('days')]).toEqual([100,10]);
 expect(new Set([...visible,...queue].map(r=>r.id)).size).toBe(15);
 expect(visible[0].documents.map(k=>visible.filter(r=>r.documents.includes(k)).length)).toEqual([12,9,4,3]);
 expect([...visible,...queue,...claims].every(r=>r.is_demo&&r.snapshot==='2026-12-14')).toBe(true)
});
it('renders read-only examples separately and keeps web clean',()=>{
 const view=(on:boolean)=><DemoMode.Provider value={on}><RealityExamples bn={false} service="birth" area="savar"/><ReportExamples bn={false} path="/contact"/><ReportExamples bn={false} path="/evaluation"/></DemoMode.Provider>;
 const r=render(view(false));expect(r.container.innerHTML).toBe('');r.rerender(view(true));
 expect(r.container.querySelectorAll('textarea[readonly]')).toHaveLength(4);expect(r.container.querySelector('form,button')).toBeNull();expect(r.container.textContent).toContain('5 of 5');expect(r.container.textContent).toContain('Median paid ৳100');expect(r.container.textContent).toContain('Jun 2026');
});
it('retrieves domestic express fees from the table',()=>{
 for(const q of ['64 pages 10 years express','64-page, 10-year, express passport fee'])expect(passportAnswer(q,'en')?.answer).toContain('10,350');
 expect(passportAnswer('৬৪ পৃষ্ঠা ১০ বছর এক্সপ্রেস','bn')?.answer).toContain('১০,৩৫০')
});
it('checks both languages for three demo claims',()=>{
 const guide={slug:passportId,documents:[],steps:[],eligibility:[],sources:[],conflicts:[]} as unknown as Detail;
 for(const bn of [true,false])expect(claims.map(c=>compareClaim(c[bn?'bn':'en'],guide,bn,false).status)).toEqual(['supported','conflict','insufficient'])
});
it('prefixes only demo shares and copies',()=>{
 expect(verdictText('result',true)).toBe('Demo example: DEMO - not real reports\nresult');
 expect(verdictText('result',false)).toBe('result')
})
import {scenarios,queued,docNames} from '../src/lib/report-examples';
import {summarize} from '../src/lib/reality';
import {featureAnswer,intent} from '../src/lib/special';
it('covers every service and area once and verifies the generated values independently',()=>{
 const ids=new Set<string>();
 expect(scenarios.length).toBe(18);
 for(const [s,a,n,paid,min,max,days,yes,no,progress,pending,held] of scenarios){
  const rows=forCell(s,a),moderation=queued(s,a);
  expect(rows).toHaveLength(n);
  for(const r of [...rows,...moderation]){
   expect(ids.has(r.id)).toBe(false);ids.add(r.id);
   expect(r.month<='2026-11'&&r.is_demo&&r.isDemo).toBe(true)
  }
  expect(rows.every(r=>r.documents.length&&r.documents.every(k=>docNames[k].length===2))).toBe(true);
  expect(summarize(rows,0).n).toBe(0);
  const sorted=rows.map(r=>r.amount).sort((a,b)=>a-b);
  expect([sorted[0],sorted[n-1]]).toEqual([min,max]);
  const result=summarize(rows.map(r=>({...r,isDemo:false,is_demo:false})),0);
  expect([result.stats?.amount.median,result.stats?.days.median]).toEqual([paid,days]);
  expect(['completed','no','ongoing'].map(k=>rows.filter(r=>r.outcome===k).length)).toEqual([yes,no,progress]);
  expect(['pending','held'].map(k=>moderation.filter(r=>r.status===k).length)).toEqual([pending,held])
 }
});
it('suppresses real medians until five approved entries and ignores demo rows',()=>{
 const real=visible.slice(0,5).map(r=>({...r,isDemo:false,is_demo:false}));
 expect(summarize([...real.slice(0,4),...visible],50).stats).toBeNull();
 expect(summarize([...real,...visible],50).stats?.amount.median).toBe(50)
});
it('routes cost questions independently of police reports and DIU',()=>{
 for(const q of ['Asol Kharcha','আসল খরচ','রিপোর্ট','অভিজ্ঞতা','মানুষ আসলে কত দিল','Reality Check','report experience','what is the actual cost?'])expect(featureAnswer(q,'bn')?.request_id,q).toBe('reality-check');
 expect(intent('পুলিশ রিপোর্ট')).toBe(false);expect(intent('police GD report')).toBe(false);
 expect(featureAnswer('DIU admission','en')?.answer).toContain('Private university');
 expect(featureAnswer('ড্যাফোডিল ভর্তি','bn')?.sources).toHaveLength(6)
});
import {vi} from 'vitest';
import {fireEvent,waitFor} from '@testing-library/react';
import {Reality} from '../src/components/reality';
const reportSample={real:{n:0,stats:null},info:{fee:4025,time:'15 working days / 21 days',docs:['প্রিন্ট করা সারসংক্ষেপ'],url:'https://www.epassport.gov.bd/instructions/passport-fees'}};
afterEach(()=>{history.replaceState({},'','/');vi.unstubAllGlobals();vi.restoreAllMocks()});
it('never sends a preview, even on implicit submit',async()=>{
 history.replaceState({},'','/experience?service=passport&area=dhaka-city&action=preview');
 const fetcher=vi.fn(async()=>({ok:true,json:async()=>reportSample}));vi.stubGlobal('fetch',fetcher);
 const view=render(<DemoMode.Provider value><Reality slug={passportId} name="Passport"/></DemoMode.Provider>);
 const submit=await view.findByText('Submit report') as HTMLButtonElement;
 expect(submit.disabled).toBe(true);fireEvent.submit(submit.form!);expect(fetcher).toHaveBeenCalledTimes(1);
 expect(view.container.querySelector('input[type=month]')?.getAttribute('value')).toMatch(/^2026-/);
});
it('provides the same service and area on the QR card, copy and print and clears the demo on exit',async()=>{
 history.replaceState({},'','/experience?service=passport&area=dhaka-city&action=card');
 vi.stubGlobal('fetch',async()=>({ok:true,json:async()=>reportSample}));
 const print=vi.fn(),writeText=vi.fn();vi.stubGlobal('print',print);vi.stubGlobal('navigator',{clipboard:{writeText}});
 const screen=(demo:boolean)=><DemoMode.Provider value={demo}><Reality slug={passportId} name="Passport"/></DemoMode.Provider>;
 const view=render(screen(true));fireEvent.click(await view.findByText('Copy card'));
 await waitFor(()=>expect(writeText).toHaveBeenCalledOnce());
 expect(writeText.mock.calls[0][0]).toMatch(/^DEMO - not real reports/);
 expect(writeText.mock.calls[0][0]).toContain('/experience?service=passport&area=dhaka-city');
 expect(writeText.mock.calls[0][0]).not.toMatch(/[ঀ-৿]/);
 fireEvent.click(view.getByText('Print or save PDF'));expect(print).toHaveBeenCalledOnce();
 expect(document.querySelector('.rc-print svg')).toBeTruthy();expect(document.querySelector('.rc-print')?.textContent).toContain('DEMO - not real reports');
 view.rerender(screen(false));await view.findByText('Copy card');expect(document.body.textContent).not.toContain('DEMO - not real reports')
})
import {documentKeys,disclosure} from '../src/lib/report-examples';
it.each([true,false])('expands all 18 persona panels in language bn=%s',bn=>{
 const i=bn?0:1;
 expect(scenarios.reduce((n,s)=>n+s[2],0)).toBe(175);
 for(const [service,area] of scenarios){
  const rows=forCell(service,area);
  const view=render(<DemoMode.Provider value><RealityExamples service={service} area={area} bn={bn}/></DemoMode.Provider>);
  fireEvent.click(view.container.querySelector('summary')!);
  expect(view.container.querySelector('details')?.open).toBe(true);
  expect(view.container.textContent?.split(disclosure[i])).toHaveLength(2);
  const articles=view.container.querySelectorAll('article');
  expect(articles.length).toBe(rows.length);
  expect(rows.some((r,j)=>j&&r.amount<rows[j-1].amount)).toBe(true);
  expect(new Set(rows.map(r=>r.name[i])).size).toBe(rows.length);
  rows.forEach((r,j)=>{
   if(j)expect(r.month<=rows[j-1].month).toBe(true);
   expect(r.documents.every(key=>documentKeys(service).includes(key))).toBe(true);
   expect(articles[j].textContent).toContain(r.name[i]);
   expect(articles[j].textContent).toContain(r.story[i]);
   expect(articles[j].textContent).not.toMatch(/demo|fictional|ডেমো|কাল্পনিক/i);
   if(bn)expect(articles[j].textContent).not.toMatch(/[a-zA-Z]/)
  });
  view.unmount()
 }
});
