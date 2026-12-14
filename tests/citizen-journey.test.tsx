import {it,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,cleanup,within} from '@testing-library/react';
import data from '../public/demo-data.json';
import {cardServices} from '../src/lib/card-services';
import {cardQuestionIntent} from '../src/lib/card-answer';
import {cardGuides,CARD_RELEASE} from '../src/lib/card-guides';
import {ranked,demoAnswer,type DemoData} from '../src/lib/demo';
import {answerServices,validAnswerServices} from '../src/lib/answer-navigation';
import {AnswerLinks} from '../src/components/answer-links';
import {SavedPreparations} from '../src/components/saved-preparations';
import {savedPreparations} from '../src/lib/saved-preparations';
import {PreparationWorkspace} from '../src/components/preparation-workspace';
import {guidedKey} from '../src/lib/guided';
import {caseKey} from '../src/lib/case-plan';
const catalogue={...data,services:[...cardServices,...data.services]} as DemoData;
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals()});
it('retrieves known services for real Bangla and Banglish aliases without matching invented names',()=>{
 for(const [q,slug] of [['টিসিবি','tcb-smart-family-card'],['টি সি বি কার্ড','tcb-smart-family-card'],['T C B','tcb-smart-family-card'],['familycard','family-card'],['ফ্যামিলিকার্ড','family-card'],['কৃষিকার্ড','krishok-card'],['krishokcard','krishok-card'],['krishi card','krishok-card']])expect(ranked(catalogue,q)[0]?.slug,q).toBe(slug);
 for(const q of ['passport','পাসপোর্ট','jonmo nibondhon','namjari','nid'])expect(ranked(catalogue,q).length,q).toBeGreaterThan(0);
 expect(ranked(catalogue,'zzzxxyq')).toEqual([]);expect(ranked(catalogue,'')).toEqual([]);
});
it('answers the document question with the actual checklist rather than a benefits wall, in both languages',()=>{
 for(const [q,lang] of [['krishok card ki lagbe','bn'],['What documents do I need for Farmers Card?','en']]){const result=demoAnswer(catalogue,q,lang);expect(result.language).toBe(lang);for(const item of cardGuides[1].checklist)expect(result.answer).toContain(lang==='bn'?item.text.bn:item.text.en);expect(result.answer).not.toContain('Guide:');expect(result.answer).not.toContain('2,500');expect(result.answer).not.toContain('২,৫০০');expect(result.sources.length).toBeGreaterThan(0)}
});
it('links a sourced answer to the specific guide and preparation without enabling arbitrary destinations',()=>{
 const response=demoAnswer(catalogue,'টিসিবি কার্ডের কাগজ','bn');const related=answerServices(catalogue,'টিসিবি কার্ডের কাগজ',response.sources);expect(related).toHaveLength(1);expect(related[0].guide_url).toBe('/cards/tcb-smart-family-card');render(<AnswerLinks response={{...response,related_services:related}}/>);expect(screen.getAllByRole('link',{name:'Open this guide'})[0].getAttribute('href')).toBe('/cards/tcb-smart-family-card');expect(screen.getAllByRole('link',{name:'Prepare for this service'})[0].getAttribute('href')).toBe('/cards/tcb-smart-family-card#preparation');expect(validAnswerServices({...response,related_services:[{...related[0],guide_url:'https://evil.test'}]})).toEqual([]);expect(answerServices(catalogue,'TCB',[])).toEqual([]);
});
it('makes existing card, passport and case storage discoverable without rewriting it or exposing answers',()=>{
 const values=new Map<string,string>([['janun-card-preparation-v1:krishok-card',JSON.stringify({release:CARD_RELEASE,checked:['prep-0','prep-0']})],[guidedKey,JSON.stringify({version:1,answers:{application:'new',identity:'yes'},checked:{},baseline:{},savedAt:'2026-12-09'})],[caseKey,JSON.stringify({version:1,goals:['passport'],answers:{identity:'yes'},checked:{},baseline:{}})]]);const read=vi.fn((key:string)=>values.get(key)||null);const result=savedPreparations(read);expect(result.items.map(x=>x.id)).toEqual(['krishok-card','guided-passport','combined-case']);expect(result.items[0].count).toBe(1);expect(JSON.stringify(result)).not.toContain('identity');expect(result.items[0].href).toBe('/cards/krishok-card#preparation');expect(result.items[1].href).toBe('/prepare');expect(values.size).toBe(3);
});
it('labels outdated progress and handles corrupt or unavailable browser storage without false completion',()=>{
 const stale=savedPreparations(key=>key.includes('family-card')?JSON.stringify({release:'old',checked:['prep-0']}):'{');expect(stale.items[0].needsReview).toBe(true);expect(stale.items[0].count).toBe(0);expect(savedPreparations(()=>'{').items).toEqual([]);expect(savedPreparations(()=>{throw new Error('blocked')}).unavailable).toBe(true);
});
it('shows a resume route for existing checks and an honest empty state',async()=>{
 const view=render(<SavedPreparations/>);expect(await screen.findByText('No saved preparation yet. Checking a card task or answering a passport question creates a preparation you can return to.')).toBeTruthy();view.unmount();localStorage.setItem('janun-card-preparation-v1:krishok-card',JSON.stringify({release:CARD_RELEASE,checked:['prep-0']}));render(<SavedPreparations/>);expect(await screen.findByText('1/3 preparation items checked')).toBeTruthy();expect(screen.getByRole('link',{name:'Continue preparation'}).getAttribute('href')).toBe('/cards/krishok-card#preparation');
});
it('loads the live catalogue with newly added services and recovers from an API failure without an admin login',async()=>{
 let fail=true;const fetcher=vi.fn(async(url:string)=>{if(url.includes('/categories'))return Response.json([]);if(fail)return Response.json({detail:'Service temporarily unavailable.'},{status:503});if(url.includes('/services?'))return Response.json({items:[cardServices[1]],total:1});return Response.json(cardServices[1])});vi.stubGlobal('fetch',fetcher);render(<PreparationWorkspace/>);expect(await screen.findByText('Service temporarily unavailable.')).toBeTruthy();fail=false;fireEvent.click(screen.getByRole('button',{name:'Try again'}));const add=await screen.findByRole('button',{name:'Add'});fireEvent.click(add);expect(await screen.findByRole('heading',{name:cardServices[1].name_en})).toBeTruthy();expect(fetcher.mock.calls.some(([url])=>String(url).includes('/demo-data.json'))).toBe(false);expect(fetcher.mock.calls.some(([url])=>String(url).includes('/admin'))).toBe(false);
});

it('does not mistake the full TCB Smart Family Card name for a request to compare two programmes',()=>{expect(cardQuestionIntent('TCB Smart Family Card documents')).toBe('documents');expect(cardQuestionIntent('TCB and Family Card difference')).toBe('interaction');const response=demoAnswer(catalogue,'TCB Smart Family Card documents','en');expect(response.answer).toContain('Beneficiary’s NID');expect(answerServices(catalogue,'TCB Smart Family Card documents',response.sources).map(s=>s.slug)).toEqual(['tcb-smart-family-card']);});
