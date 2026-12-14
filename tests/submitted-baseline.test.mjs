import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const baseline=JSON.parse(readFileSync('submitted-baseline-manifest.json')).files;
const additions=JSON.parse(readFileSync('tests/fixtures/reviewed-ui-insertions.json'));
function submittedSource(path){let source=readFileSync(path,'utf8');for(const [from,to] of additions[path]||[]){assert.ok(source.includes(from),'documented insertion missing: '+path);source=source.replace(from,to)}return source.replace("import Link from '@/components/native-link';","import Link from 'next/link';")}
test('preserves submitted design and source apart from documented guide navigation and empty-result additions',()=>{
 for(const [path,hash] of Object.entries(baseline)){if(path==='homeHeroSha256')continue;assert.equal(sha(path.endsWith('.tsx')?submittedSource(path):readFileSync(path)),hash,path+' diverged from submitted baseline')}
});
test('keeps the approved homepage hero intact while adding tools below it',()=>{
 const source=readFileSync('src/components/home.tsx','utf8');const hero=source.slice(source.indexOf('<section className="citizen-hero">'),source.indexOf(' <section className="wrap home-categories">')).replace('if(wantsJourneys(q))router.push(collectionPath);else ','');
 assert.equal(sha(hero),baseline.homeHeroSha256);
 assert.doesNotMatch(source,/core-heading|jr-links|RealityFeature|rc-bars/);
 const positions=['citizen-hero','home-categories','citizen-categories','home-reality-strip','home-features','finals-launch','home-note'].map(k=>source.indexOf(k));
 assert.ok(positions.every((v,i)=>v>=0&&(!i||v>positions[i-1])));
});
