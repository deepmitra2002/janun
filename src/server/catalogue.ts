import {diu} from '@/lib/diu'
import {applyFilledReview} from '@/lib/filled-review';
import {withResearch} from '@/lib/review-additions';
// Imported only by server routes. The unpublished team catalogue never enters client bundles.
import {portalLink} from '@/lib/guide-links';
import {citizenCopy} from '@/lib/citizen-text';
import supplied from '../../public/demo-data.json';
import research from '../../backend/data/team-catalogue.json';
import {env} from 'cloudflare:workers';
import {cardServices} from '@/lib/card-services';
import type {DemoData,DemoService} from '@/lib/demo';
export const baseline=supplied as unknown as DemoData;
export const publicRecords=[...baseline.services,...cardServices];
export type ResearchRow={id:string;owner:string;table:string;kind:string;name:string;name_en:string;original_id:string;import_enabled:boolean;payload?:Record<string,unknown>};
export const team=research as unknown as {records:ResearchRow[]};
export function database(){if(!env.DB)throw new Error('The persistent database is unavailable.');return env.DB;}
export async function rows<T>(sql:string,...args:unknown[]):Promise<T[]>{const result=await database().prepare(sql).bind(...args).all<T>();return result.results;}
export async function first<T>(sql:string,...args:unknown[]):Promise<T|null>{return database().prepare(sql).bind(...args).first<T>();}
export type StoredService={id:string;slug:string;status:string;record:string;revision:number};
export async function catalogue(){
 const stored=await rows<StoredService>('SELECT id, slug, status, record, revision FROM catalogue_services');
 const all=new Map([diu,...cardServices,...baseline.services].map(s=>[s.slug,s]));
 for(const row of stored){if(['draft','archived'].includes(row.status)){all.delete(row.slug);continue;}all.set(row.slug,{...JSON.parse(row.record),status:row.status});}
 const approved=await rows<{service_id:string;claims:string;url:string;title:string;agency:string;id:string;verified_at:string;review_due:string}>(`SELECT s.service_id, v.claims, s.url, s.title, s.agency, v.id, v.verified_at, v.review_due FROM catalogue_sources s JOIN catalogue_versions v ON s.current_version=v.id WHERE v.status='published' AND v.review_due>?`,new Date().toISOString());
 for(const [slug,service] of all){const versions=approved.filter(v=>v.service_id===service.id);if(!versions.length)continue;
  const merged={...service};for(const v of versions){const claims=JSON.parse(v.claims);for(const key of ['steps','documents','eligibility','fees','processing_time','deadline'] as const){if(claims[key]!==undefined)(merged as unknown as Record<string,unknown>)[key]=claims[key];}}
  merged.sources=versions.map(v=>({id:v.id,title:v.title,url:v.url,agency:v.agency,verified_at:v.verified_at,review_due:v.review_due,review_status:'published'}));merged.verification_status='current';merged.last_verified_at=versions.map(v=>v.verified_at).sort().at(-1)||null;merged.conflicts=service.conflicts;all.set(slug,merged);
 }
 return {...baseline,services:[...all.values()].map(s=>{const copy=citizenCopy(applyFilledReview(withResearch(s)));const raw=s.official_url||'';const url=portalLink(raw)
 if(url&&/\s+(?=\(|;)/.test(raw))return {...copy,official_url:url,conflicts:[...s.conflicts,raw]}
 return {...copy,official_url:url}})};
}
export async function serviceDetail(slug:string){const data=await catalogue();return data.services.find(s=>s.slug===(data.aliases?.[slug]||slug));}
export function seedSource(service:DemoService,index:number){const source=service.sources[index];const id='submitted:'+service.slug+':'+index;const versionId=id+':import';const timestamp=source.checked_at?new Date(source.checked_at).toISOString():'2026-10-25T00:00:00.000Z';
 return {id,versionId,timestamp,source,content:'IMPORTED JANUN RESEARCH — NOT AN AUTHENTICATED ORIGINAL DOCUMENT\nOfficial reference: '+source.url+'\nScope: '+service.scope+'\n'+JSON.stringify({steps:service.steps,documents:service.documents,eligibility:service.eligibility,fees:service.fees,processing_time:service.processing_time,deadline:service.deadline,limitations:service.conflicts},null,2),claims:{steps:service.steps,documents:service.documents,eligibility:service.eligibility,fees:service.fees,processing_time:service.processing_time,deadline:service.deadline}};
}
export async function importChunk(stage:'catalogue'|'research',offset:number){
 const db=database();const statements:D1PreparedStatement[]=[];const limit=stage==='catalogue'?20:100;const time=new Date().toISOString();
 if(stage==='catalogue'){
  const records=publicRecords.slice(offset,offset+limit);
  const serviceRows=records.map(service=>({id:service.id,slug:service.slug,category:service.category,status:service.status,record:JSON.stringify(service),updated_at:time}));
  const sourceRows=records.flatMap(service=>service.sources.map((_,i)=>{const v=seedSource(service,i);return {id:v.id,service_id:service.id,url:v.source.url,title:v.source.title,agency:v.source.agency||'',current_version:v.versionId};}));
  const versionRows=records.flatMap(service=>service.sources.map((_,i)=>{const v=seedSource(service,i);return {id:v.versionId,source_id:v.id,status:'pending',content:v.content,claims:JSON.stringify(v.claims),retrieved_at:v.timestamp};}));
  statements.push(db.prepare("INSERT OR IGNORE INTO catalogue_services (id,slug,category,status,record,revision,updated_at) SELECT json_extract(value,'$.id'),json_extract(value,'$.slug'),json_extract(value,'$.category'),json_extract(value,'$.status'),json_extract(value,'$.record'),0,json_extract(value,'$.updated_at') FROM json_each(?)").bind(JSON.stringify(serviceRows)));
  statements.push(db.prepare("INSERT OR IGNORE INTO catalogue_sources (id,service_id,url,title,agency,current_version) SELECT json_extract(value,'$.id'),json_extract(value,'$.service_id'),json_extract(value,'$.url'),json_extract(value,'$.title'),json_extract(value,'$.agency'),json_extract(value,'$.current_version') FROM json_each(?)").bind(JSON.stringify(sourceRows)));
  statements.push(db.prepare("INSERT OR IGNORE INTO catalogue_versions (id,source_id,status,content,claims,retrieved_at) SELECT json_extract(value,'$.id'),json_extract(value,'$.source_id'),json_extract(value,'$.status'),json_extract(value,'$.content'),json_extract(value,'$.claims'),json_extract(value,'$.retrieved_at') FROM json_each(?)").bind(JSON.stringify(versionRows)));
 }else{
  const records=team.records.slice(offset,offset+limit).map(r=>({id:r.id,owner:r.owner,kind:r.kind,table_name:r.table,record:JSON.stringify(r),search_text:JSON.stringify(r).toLowerCase()}));
  statements.push(db.prepare("INSERT OR IGNORE INTO research_records (id,owner,kind,table_name,record,search_text) SELECT json_extract(value,'$.id'),json_extract(value,'$.owner'),json_extract(value,'$.kind'),json_extract(value,'$.table_name'),json_extract(value,'$.record'),json_extract(value,'$.search_text') FROM json_each(?)").bind(JSON.stringify(records)));
 }
 await db.batch(statements);
 const total=stage==='catalogue'?publicRecords.length:team.records.length;return {stage,next:Math.min(total,offset+limit),total,done:offset+limit>=total};
}
export async function counts(){const s=await first<{n:number}>('SELECT count(*) n FROM catalogue_services'),r=await first<{n:number}>('SELECT count(*) n FROM research_records'),sources=await first<{n:number}>('SELECT count(*) n FROM catalogue_sources');return {services:s?.n||0,research:r?.n||0,sources:sources?.n||0,expectedServices:publicRecords.length,expectedResearch:team.records.length};}

const IMPORT_RELEASE='submitted-2026-10-25';
// Deployment maintenance only: append the fixed supplied dataset, never client input.
// Anyone may trigger a bounded step; it grants no read or edit access to protected records.
export async function loadSuppliedData(){
 const db=database();
 for(const stage of ['catalogue','research'] as const){
  const id=(stage==='catalogue'?'public-cards-2026-12-07':IMPORT_RELEASE)+':'+stage;
  await db.prepare('INSERT OR IGNORE INTO dataset_imports (id,cursor,completed,updated_at) VALUES (?,0,0,?)').bind(id,new Date().toISOString()).run();
  const state=await first<{cursor:number;completed:number}>('SELECT cursor,completed FROM dataset_imports WHERE id=?',id);
  if(!state)throw new Error('Dataset setup state is unavailable.');
  if(state.completed)continue;
  const result=await importChunk(stage,state.cursor);
  await db.prepare('UPDATE dataset_imports SET cursor=?,completed=?,updated_at=? WHERE id=? AND cursor=?').bind(result.next,result.done?1:0,new Date().toISOString(),id,state.cursor).run();
  return {done:stage==='research'&&result.done,stage,loaded:result.next,total:result.total};
 }
 return {done:true,stage:'complete',loaded:publicRecords.length+team.records.length,total:publicRecords.length+team.records.length};
}
