import ts from 'typescript';
import {expect,it} from 'vitest';
import {readFileSync,readdirSync} from 'node:fs';
import {actionableService} from '../src/lib/citizen-list';
import {groupSources,isOfficial} from '../src/lib/citizen-sources';
import {sourcePage} from '../src/lib/source-library';
import {facts} from '../src/lib/quick-facts';
import {bangla} from '../src/lib/citizen-text';
import {cardServices} from '../src/lib/card-services';
import type {Detail} from '../src/lib/api';
const all:Detail[]=[...JSON.parse(readFileSync('public/demo-data.json','utf8')).services,...cardServices];
const banned=/পর্যালোচনা বাকি|baseline|ডেমো নোটিস দেখুন|সরবরাহকৃত প্রমাণের ছবি|গবেষণার রেকর্ড|গবেষণার অবস্থা|মাস্টার তালিকা|ডিরেক্টরি তৈরি|source card|\.docx|Illustrative chart/i;
it('keeps reference-only records out of citizen choices',()=>{
 const options=all.filter(actionableService);
 expect(options.length).toBeGreaterThan(200);
 for(const s of options)expect(s.name_bn+' '+s.name_en).not.toMatch(/ডিরেক্টরি|সঠিক রুট|পোর্টালের তালিকা|মাস্টার তালিকা|director(y|ies)|master list|merit policy|fee calculator|mutation fees|copy fee|internal rout/i);
 expect(actionableService({slug:'empty',steps:[],documents:[],eligibility:[]})).toBe(false);
});
it('scans public component copy including recovery choices',()=>{
 for(const f of readdirSync('src/components').filter(f=>f.endsWith('.tsx')&&!/admin|notice-review/.test(f))){
 const file=ts.createSourceFile(f,readFileSync('src/components/'+f,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 function scan(node:ts.Node){
  if(ts.isStringLiteralLike(node)||ts.isJsxText(node)||ts.isTemplateLiteralToken(node)){
   if(banned.test(node.text))throw new Error(f+' contains '+node.text.slice(0,110));
  }
  ts.forEachChild(node,scan);
 }
 scan(file);
 }
 expect(readFileSync('src/components/recovery-guide.tsx','utf8')).not.toMatch(/BRAC merit policy/);
});
it.each(['jugantor.com','www.nagoriksheba.com','nagoriksheba.info','technicalalamin.com','bangla.bdnews24.com','bdnews24.com','evilgov.bd','gov.bd.example.org','staging.land.gov.bd'])('rejects %s as a government host',h=>expect(isOfficial('https://'+h)).toBe(false));
it('normalizes links, retains the latest check and separates distinct pages',()=>{
 const urls=['https://www.dss.gov.bd/a/?utm_medium=mail','http://dss.gov.bd/a#top','https://dss.gov.bd/b'];
 const groups=groupSources(urls.map((url,i)=>({id:String(i),title:'DSS',url,checked_at:'2026-11-0'+(i+1)})));
 expect(groups[0].pages.map(s=>s.id)).toEqual(['2','1']);
 expect(isOfficial(urls[0])).toBe(true)
});
it('filters before pagination',()=>{
 const page=(q:string)=>sourcePage(all,new URL('https://example.org/?'+q));
 const a=page('page=1'),b=page('page=2');
 expect(a.items).toHaveLength(10);expect(new Set([...a.items,...b.items].map(x=>x.url)).size).toBe(20);
 expect(page('kind=government&q=jugantor.com').total).toBe(0);
 expect(page('kind=secondary&q=jugantor.com').total).toBeGreaterThan(0)
});
it('states fees on answer cards and explains localised terms',()=>{
 for(const s of all)expect(facts(s,true).shortFee).not.toMatch(/বিস্তারিত দেখুন|^$/);
 const nid=facts(all.find(s=>s.slug==='team-sami-janun-id-002')!,true);
 expect(nid.shortFee).toMatch(/ভ্যাটসহ প্রথমবার ৳২৩০.*দ্বিতীয়বার ৳৩৪৫.*৳৪৬০.*১১৫\/২৩০\/৩৪৫.*৩৪৫\/৪৬০\/৫৭৫/);
 expect(bangla('2026-12-09 VAT RPO DCR TCB VWB')).toBe('০৯/১২/২০২৬ ভ্যাট আঞ্চলিক পাসপোর্ট অফিস ডিসিআর টিসিবি ভিডব্লিউবি')
});
