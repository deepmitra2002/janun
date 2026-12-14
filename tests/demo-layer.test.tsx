import {it,expect,vi,afterEach} from 'vitest';
import {render,screen,fireEvent,cleanup,waitFor} from '@testing-library/react';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {preferences,demoAnswers,steps,core,features,birthId,birthQuery,demoKey} from '../src/lib/demo-story';
import {ranked,type DemoData} from '../src/lib/demo';
import {cardGuides} from '../src/lib/card-guides';
import {Shell} from '../src/components/shell';
import {serviceEvidence} from '../src/lib/evidence';
import {passportId} from '../src/lib/passport-fee';
vi.mock('next/navigation',()=>({usePathname:()=>'/'}));
const data:DemoData=JSON.parse(readFileSync('public/demo-data.json','utf8'));
afterEach(()=>{cleanup();vi.unstubAllGlobals();localStorage.clear();sessionStorage.clear()});
it('starts a new desktop in Mobile Light and prevents recursive previews',()=>{
 expect(preferences(null,null,false,1440)).toEqual({view:'mobile',theme:'light',compact:false});
 expect(preferences('mobile','dark',true,390).view).toBe('desktop')
});
it.each(['dark','system','light'])('respects %s and every saved display option',theme=>{
 for(const view of ['desktop','tablet','mobile'])expect(preferences(view,theme,false,1440)).toMatchObject({view,theme});
 expect(preferences('tablet',theme,false,1160).compact).toBe(true)
});
it('uses the real catalogue, fee source and checklist configuration for the demo',()=>{
 expect(steps).toHaveLength(7);
 expect(ranked(data,birthQuery)[0].slug).toBe(birthId);
 expect(new URL(steps[0][4],location.origin).searchParams.get('q')).toBe(birthQuery);
 const result=demoAnswers(true);
 expect(result.answer?.answer).toContain('৳৪,০২৫');
 expect(result.answer?.sources).toHaveLength(1);
 expect(result.answer?.sources[0]).toMatchObject({url:expect.stringContaining('epassport.gov.bd'),checked_at:expect.any(String)});
 expect(serviceEvidence(passportId).context_questions.length).toBeGreaterThan(0);
 expect(result.archive?.sha256).toHaveLength(64);
 expect(cardGuides.length).toBe(3);
 expect(core.map(x=>x[2])).toEqual(expect.arrayContaining(cardGuides.map(g=>'/cards/'+g.slug)));
 expect(new Set(core.map(x=>x[2])).size).toBe(6)
});
it('evaluates both fee guard cases against the same evidence in either language',()=>{
 for(const bn of [true,false]){
 const result=demoAnswers(bn);
 expect(result.supported.conditional).toBe(true);
 expect(result.falseFee.status).toBe('conflict');
 expect(result.falseFee.explanation).toContain(bn?'৪,০২৫':'4,025');
 expect(result.falseFee.evidence).toEqual(result.answer?.sources)
 }
});
it('covers all public routes with working feature, hub or story targets',()=>{
 expect(features).toHaveLength(6);
 const links=[...features.flatMap(g=>g[2].map(x=>x[2])),...steps.map(x=>x[4]),...core.map(x=>x[2])];
 const paths=links.filter(h=>h.startsWith('/')).map(h=>new URL(h,location.origin).pathname);
 const internal=['admin','api','check','source-review'];
 for(const dir of readdirSync('src/app'))if(!internal.includes(dir)&&existsSync('src/app/'+dir+'/page.tsx'))expect(paths).toContain('/'+dir);
 for(const path of paths)expect(existsSync('src/app'+path.replace(/^\/(services|cards)\/.+$/,'/$1/[slug]')+'/page.tsx'),path).toBe(true);
 expect(links).toEqual(expect.arrayContaining(['tour','settings','/verify','/readiness','/experience','/proof','/local-help','/workspace']));
});
function mount(width:number){
 vi.stubGlobal('innerWidth',width);
 vi.stubGlobal('matchMedia',()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
 vi.stubGlobal('fetch',async(url:string)=>({ok:true,json:async()=>url.includes('reality')?{real:{n:0}}:url.includes('categories')||url.includes('index=1')?[]:{total:0,items:[]}}));
 return render(<Shell><p>Normal Janun</p></Shell>)
}
it.each([390,430,900])('renders full-width at %i without an iframe',async width=>{
 const {container}=mount(width);
 expect(await screen.findByRole('button',{name:'ডেমো গাইড'})).toBeTruthy();
 expect(container.querySelector('iframe')).toBeNull();
 expect(screen.getByText('Normal Janun')).toBeTruthy()
});
it('runs each real target, resets only demo state, exits and re-enters',async()=>{
 localStorage.setItem('janun-saved','keep');
 const {container}=mount(1440);
 const frame=()=>container.querySelector('iframe')?.getAttribute('src');
 await waitFor(()=>expect(frame()).toBe('/?frame=1'));
 const buttons=screen.getAllByRole('button',{name:/^চালান /});
 expect(buttons).toHaveLength(7);
 buttons.forEach((b,k)=>{fireEvent.click(b);const url=new URL(frame()!,location.origin);url.searchParams.delete('frame');const target=new URL(steps[k][4],location.origin);expect(url.pathname).toBe(target.pathname);expect([...url.searchParams]).toEqual([...target.searchParams])});
 expect(sessionStorage.getItem(demoKey)).toBeTruthy();
 fireEvent.click(screen.getAllByRole('button',{name:'ডেমো আবার শুরু করুন'})[0]);
 expect(frame()).toBe('/?frame=1');expect(sessionStorage.getItem(demoKey)).toBeNull();expect(localStorage.getItem('janun-saved')).toBe('keep');
 fireEvent.click(screen.getByRole('button',{name:'স্বাভাবিক ওয়েব ভিউ'}));
 expect(container.querySelector('iframe')).toBeNull();expect(localStorage.getItem('janun-view')).toBe('desktop');
 expect(document.documentElement.dataset.theme).toBe('light');
 fireEvent.click(screen.getByRole('button',{name:'ডেমো ভিউ'}));expect(frame()).toBe('/?frame=1')
});
it('shows dated evidence in both panels when the summary is incomplete',async()=>{
 localStorage.setItem('janun-language','en');
 const {container}=mount(1440);
 for(const tab of ['Evidence','System']){
  fireEvent.click(await screen.findByRole('button',{name:tab}));
  const panel=container.querySelector('.jd-layout > aside:last-child')!;
  await waitFor(()=>expect(panel.textContent).toContain('Snapshot · 14 December 2026'));
  for(const value of ['700','441','65','24'])expect(panel.textContent).toContain(value);
  expect(panel.textContent).not.toMatch(/…|Some data unavailable/);
 }
});
