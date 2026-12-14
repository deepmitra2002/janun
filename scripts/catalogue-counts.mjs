// Run with Node 22.13+ after npm ci. No production data or network required.
import {portalLink} from "../src/lib/guide-links.ts";
import {readFileSync} from 'node:fs';
import {cases, areas} from '../src/lib/reality.ts';
import {actionableService, citizenService} from '../src/lib/citizen-list.ts';
import {cardServices} from '../src/lib/card-services.ts';
import {diu} from '../src/lib/diu.ts';
import {sourcePage} from '../src/lib/source-library.ts';
import {withResearch} from '../src/lib/review-additions.ts';
import {applyFilledReview} from '../src/lib/filled-review.ts';
import {citizenCopy} from '../src/lib/citizen-text.ts';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const baseline=read('public/demo-data.json');
const cells=read('src/lib/personas.json');
const rows=[...new Map([diu,...cardServices,...baseline.services].map(s=>[s.slug,s])).values()]
  .map(s=>({...citizenCopy(applyFilledReview(withResearch(s))),official_url:portalLink(s.official_url||"")})).filter(citizenService);
const {total,government,pdfs}=sourcePage(rows,new URL('https://example.invalid/?summary=1'));
console.table({
  baseline:baseline.services.length,categories:baseline.categories.length,directory:rows.length,
  readiness:rows.filter(actionableService).length,sources:total,government,other:total-government,pdfs,
  archives:read('src/lib/proof-manifest.json').length,
  reportKeys:new Set(baseline.services.flatMap(s=>cases(s.slug))).size,areas:areas.length,
  exampleVariants:new Set(cells.map(c=>c.service)).size,exampleCells:cells.length,
  fictionalExperiences:cells.reduce((n,c)=>n+c.records.length,0)
});
