import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {ranked,type DemoData} from '../src/lib/demo';
import {matchServices} from '../src/lib/service-search';
const data=JSON.parse(readFileSync('public/demo-data.json','utf8')) as DemoData;
const birth='team-sami-janun-cr-002', passport='team-nafiew-janun-pass-001';
it.each([['jonmo nibondhon songsodhon',birth],['জন্ম নিবন্ধন সংশোধন',birth],['passport',passport],['পাসপোর্ট',passport],['namjari','e-mutation-application'],['boyosko bhata','team-deep-hsf-001']])('ranks %s first in both search interfaces',(query,slug)=>{
 expect(ranked(data,query)[0]?.slug).toBe(slug);
 expect(matchServices(data.services,query)[0]?.slug).toBe(slug);
});

import {vi,afterEach} from 'vitest';
import {fireEvent,render,screen,cleanup} from '@testing-library/react';
import {Assistant} from '../src/components/assistant';
import {demoAnswer} from '../src/lib/demo';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it('sends the passport suggestion immediately and returns documents when AI is offline',async()=>{
 const question='What do I need for a passport?';
 const rows=ranked(data,question);
 const answer=demoAnswer(data,question);
 vi.stubGlobal('fetch',vi.fn(async(url:string)=>Response.json(String(url).includes('/chat')?{...answer,status:'provider_unconfigured'}:{items:rows})));
 render(<Assistant/>);
 fireEvent.click(screen.getByText(question));
 expect(await screen.findByText(/Under 18|Application Summary/)).toBeTruthy();
 expect(screen.queryByText(/provider_unconfigured/)).toBeNull();
});
import {publicSlug,recordSlug} from '../src/lib/public-path';
import {compareClaim} from '../src/lib/check';
it('maps all catalogue URLs reversibly without exposing team IDs',()=>{
 for(const s of data.services){
  expect(publicSlug(s.slug)).not.toMatch(/^team-/);
  expect(recordSlug(publicSlug(s.slug))).toBe(s.slug);
 }
});
it('explains the scope of the regular fee and cites its dated source',()=>{
 const s=data.services.find(x=>x.slug===passport)!;
 const answer=compareClaim('ই-পাসপোর্টের সাধারণ ফি ৪,০২৫ টাকা।',s,true,false);
 expect(answer.status).toBe('supported');
 expect(answer.explanation).toMatch(/৪৮.*৫.*৪,০২৫/);
 expect(answer.evidence[0].checked_at).toBeTruthy();
 expect(compareClaim(answer.claim,data.services.find(x=>x.slug===birth)!,true,false).status).toBe('insufficient');
});
