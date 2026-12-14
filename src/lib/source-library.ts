import type {Detail,Source} from './api';
import {groupSources,references} from './citizen-sources';
import {evidenceOverlay,serviceEvidence,sourceKind,improveSource} from './evidence';
export type Item=Source&{category?:string};
export function sourcePage(services:Detail[],url:URL){
 const params=url.searchParams,kind=params.get('kind'),q=params.get('q')?.trim().toLowerCase().normalize(),page=Math.max(1,Number(params.get('page'))||1);
 const cfg=serviceEvidence('team-nafiew-janun-pass-001');
 const links:Item[]=services.flatMap(s=>references(s).map(x=>({...improveSource(x,s),category:s.category})));
 links.push(...evidenceOverlay.rules.map(r=>r.source),cfg.fee_source,...cfg.material_sources);
 const rows=groupSources(links).flatMap(g=>g.pages).filter(s=>
 (!kind||kind==='all'||(kind==='attachments'?/\.pdf(?:[?#]|$)/i.test(s.url):sourceKind(s)===kind))&&
 (!q||[s.title,s.title_bn,s.agency,s.url].join(' ').normalize().toLowerCase().includes(q)));
 const items=[...rows.filter(s=>sourceKind(s)==='government').sort((a,b)=>Number(b.url===cfg.fee_source.url)-Number(a.url===cfg.fee_source.url)),...rows.filter(s=>sourceKind(s)==='secondary')];
 return {total:items.length,...(params.get('summary')==='1'?{government:items.filter(s=>sourceKind(s)==='government').length,pdfs:items.filter(s=>/\.pdf(?:[?#]|$)/i.test(s.url)).length}:{}),items:items.slice((page-1)*10,page*10)}
}
