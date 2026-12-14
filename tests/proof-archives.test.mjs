import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const manifest=JSON.parse(readFileSync(new URL('../src/lib/proof-manifest.json',import.meta.url)));
test('every indexed archive exists, matches its fingerprint and has a complete page index',()=>{
 assert.equal(new Set(manifest.map(d=>d.id)).size,manifest.length);
 for(const doc of manifest){
 const file=readFileSync(new URL('../public'+doc.path,import.meta.url));assert.equal(createHash('sha256').update(file).digest('hex'),doc.sha256);
 const index=JSON.parse(readFileSync(new URL('../public/proof-data/'+doc.id+'.json',import.meta.url)));assert.equal(index.sha256,doc.sha256);assert.equal(index.pages.length,doc.pages);assert.deepEqual(index.pages.map(p=>p.page),Array.from({length:doc.pages},(_,i)=>i+1));
 }
});
