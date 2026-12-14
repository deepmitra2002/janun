import {expect,it} from 'vitest';
import data from '../public/demo-data.json';
import updates from '../src/lib/december-sources.json';
import {withResearch} from '../src/lib/review-additions';
import {pastDeadline} from '../src/lib/citizen-text';
import type {DemoData} from '../src/lib/demo';

const records=(data as unknown as DemoData).services;
it('links each addition to evidence and leaves original values and approved claims untouched',()=>{
 for(const [slug,entries] of Object.entries(updates)){
   const original=records.find(r=>r.slug===slug)!;
   const updated=withResearch(original);
   expect(withResearch(updated)).toEqual(updated);
   const approved={...original,verification_status:'current' as const};
   expect(withResearch(approved)).toBe(approved);
   for(const row of entries){
     expect(new URL(row.url).protocol).toBe("https:");
     expect(updated.sources.some(s=>s.url===row.url&&s.kind?.startsWith('dec-')),slug).toBe(true);
     for(const [field,value] of Object.entries(row.values)){
       const before=(original as unknown as Record<string,string>)[field];
       expect(!before?.length||String(before)==="যাচাই করা হয়নি",slug).toBe(true);
       expect(updated,slug).toHaveProperty(field,Array.isArray(value)?expect.arrayContaining(value):value);
     }
   }
 }
});
it('keeps local expiry dates separate from previous cycles',()=>{
 const today=Date.parse('2026-12-12T00:00:00Z');
 for(const i of [86,89,114,259])expect(pastDeadline(records[i].deadline,today),records[i].slug).toBe(true);
 expect(pastDeadline(records[84].deadline,today)).toBe(false);
 expect(pastDeadline(withResearch(records[41]).deadline,today)).toBe(false);
});
