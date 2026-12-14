import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {ranked,type DemoData} from '../src/lib/demo';
import {featureAnswer} from '../src/lib/special';
import {feeClaim,birthSource} from '../src/lib/fee-check';
import {passportId,regularSource} from '../src/lib/passport-fee';
import {coverage} from '../src/components/coverage';
const data=JSON.parse(readFileSync('public/demo-data.json','utf8')) as DemoData;
it.each(['Passport fee is Tk 1,000','পাসপোর্ট ফি ১০০০ টাকা','passport 1000 taka'])('checks %s',q=>{
 expect(feeClaim(q,passportId,false)).toMatchObject({status:'conflict',evidence:[regularSource]});
});
it.each(['Regular passport fee Tk 4,025, 48 pages, 5 years','সাধারণ পাসপোর্ট ৪৮ পৃষ্ঠা ৫ বছর ফি ৳৪০২৫','passport 48 pata 5 bochor regular 4025 taka'])('checks conditions in %s',q=>{
 expect(feeClaim(q,passportId,true)?.status).toBe('supported');
});
it('asks for missing conditions and isolates birth fees',()=>{
 expect(feeClaim('Passport fee Tk 4025',passportId,false)?.status).toBe('partial');
 expect(feeClaim('Birth fee Tk 500',passportId,false)).toMatchObject({status:'conflict',evidence:[birthSource]});
});
it.each(['jonmo nibondhon songsodhon korte koto taka?','জন্ম নিবন্ধন সংশোধন কত টাকা?'])('answers %s',q=>{
 const a=featureAnswer(q,'bn');
 expect(a?.sources?.[0].url).toBe(birthSource.url);
 expect(a?.answer).toMatch(/৳৫০.*৳১০০/);
});
it('shows the published scope and ranks common requests',()=>{
 expect(Object.values(coverage)).toEqual([270,244,700,441,65,24]);
 expect(ranked(data,'NID')[0].slug).toBe('team-sami-janun-id-002');
 expect(ranked(data,'নামজারি')[0].slug).toBe('e-mutation-application');
});
