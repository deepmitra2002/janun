import {it,expect,afterEach,beforeEach,vi} from 'vitest';
import {render,screen,fireEvent,cleanup,waitFor} from '@testing-library/react';
import {CardGuidePage} from '../src/components/card-guides';
import {cardGuides,cardMarkdown,restoreCardChecks,CARD_RELEASE} from '../src/lib/card-guides';
import {cardServices} from '../src/lib/card-services';
import {proofDocuments} from '../src/lib/proof';
import {ranked,demoAnswer,type DemoData} from '../src/lib/demo';
beforeEach(()=>vi.stubGlobal('fetch',vi.fn(async()=>Response.json({impacts:[]}))));
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals()});
it('distinguishes cash policy, annual incentive and goods without fabricating application URLs or deadlines',()=>{
 expect(cardGuides.map(g=>g.period)).toEqual(['policy-set','annual','goods']);
 expect(cardGuides.every(g=>g.applyUrl===null)).toBe(true);
 expect(cardServices.every(s=>s.deadline===null&&s.processing_time===null&&s.verification_status==='needs_review')).toBe(true);
 expect(cardGuides[1].benefit.en).toContain('per year');expect(cardGuides[0].sections.find(s=>s.id==='other-benefits')?.items.length).toBe(2);
});
it('resolves every claim citation and real archive page, keeping the three scans unsearchable',()=>{
 for(const g of cardGuides){for(const item of [...g.checklist,...g.sections.flatMap(s=>s.items)]){expect(item.refs.length).toBeGreaterThan(0);for(const ref of item.refs){const source=g.sources.find(s=>s.id===ref.source);expect(source).toBeDefined();expect(source!.url).toMatch(/^https:\/\//);if(ref.page){const archive=proofDocuments.find(d=>d.id===source!.archive);expect(archive).toBeDefined();expect(ref.page).toBeGreaterThan(0);expect(ref.page).toBeLessThanOrEqual(archive!.pages);expect(archive!.textPages).toBe(0)}}}}
 expect(proofDocuments.length).toBe(24);expect(proofDocuments.reduce((n,d)=>n+d.pages,0)).toBe(242);
});
it('makes Bangla, English and named Banglish card queries available to source retrieval',()=>{
 const data={services:cardServices,categories:[],team_records:0} as DemoData;
 for(const q of ['ফ্যামিলি কার্ড','TCB','Krishok','Krishi','Farmers Card'])expect(ranked(data,q).some(s=>s.id.startsWith('cards:'))).toBe(true);
 const answer=demoAnswer(data,'কৃষক কার্ড কী লাগবে','bn');expect(answer.sources.length).toBeGreaterThan(0);expect(answer.answer).toContain('যা আগে গুছিয়ে রাখবেন');expect(answer.related_services?.[0].guide_url).toBe('/cards/krishok-card');
});
it('invalidates old preparation checks and discards unknown values',()=>{
 const g=cardGuides[0];expect(restoreCardChecks('{broken',g)).toEqual([]);expect(restoreCardChecks(JSON.stringify({release:'old',checked:['prep-0']}),g)).toEqual([]);expect(restoreCardChecks(JSON.stringify({release:CARD_RELEASE,checked:['prep-0','prep-99','NID:secret',5]}),g)).toEqual(['prep-0']);
});
it('persists only preparation IDs and restores / clears them without collecting identity fields',async()=>{
 const g=cardGuides[0],key='janun-card-preparation-v1:'+g.slug;
 const view=render(<CardGuidePage guide={g}/>);expect(screen.queryByRole('textbox')).toBeNull();const boxes=screen.getAllByRole('checkbox');await waitFor(()=>expect((boxes[0] as HTMLInputElement).disabled).toBe(false));fireEvent.click(boxes[0]);expect(JSON.parse(localStorage.getItem(key)!)).toEqual({release:CARD_RELEASE,checked:['prep-0'],noticeTokens:{'prep-0':'base'}});view.unmount();render(<CardGuidePage guide={g}/>);expect((screen.getAllByRole('checkbox')[0] as HTMLInputElement).checked).toBe(true);fireEvent.click(screen.getByRole('button',{name:'Clear my checks'}));expect((screen.getAllByRole('checkbox')[0] as HTMLInputElement).checked).toBe(false);
});
it('exports both languages with preparation state, policy context and original source URLs',()=>{
 for(const bn of [true,false])for(const g of cardGuides){const text=cardMarkdown(g,bn,['prep-0']);expect(text).toContain('- [x]');expect(text).toContain(g.sources[0].url);expect(text).toContain(CARD_RELEASE);expect(text).toContain('PDF p.');expect(text).toContain(bn?'যোগ্যতার সিদ্ধান্ত নয়':'not an application or eligibility decision')}
});
