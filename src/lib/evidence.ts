import {feeText} from './citizen-text';
import overlay from './evidence-overlay.json';
import type {Detail,Source} from './api';
export const evidenceOverlay=overlay;
export type ContextAnswers=Record<string,string>;
export type StructuredRequirement={id:string;text_bn:string;text_en:string;kind:string;when_context?:Record<string,string[]>;provenance:string};
export function serviceEvidence(slug:string){return (overlay.services as Record<string,typeof overlay.services['team-nafiew-janun-pass-001']>)[slug]}
export function applicableRequirements(slug:string,context:ContextAnswers,bn:boolean){const config=serviceEvidence(slug);if(!config)return null;const items=(config.structured_requirements as StructuredRequirement[]).filter(r=>!r.when_context||Object.entries(r.when_context).every(([key,values])=>values.includes(context[key]))).map(r=>({id:r.id,text:bn?r.text_bn:r.text_en,kind:r.kind as 'document'|'eligibility'}));
 if(slug==='team-nafiew-janun-pass-001'){
  const add=(id:string,en:string,b:string)=>items.push({id,text:bn?b:en,kind:'document'});
  if(!items.some(r=>r.id==='photo-under6'))add('photo-check','Have you checked how your photo will be taken at enrolment?','নিবন্ধনের সময় কীভাবে ছবি তোলা হবে জেনে নিয়েছেন?');
  add('previous-check','Have you checked whether you need the reissue route if you have a previous passport?','আগের পাসপোর্ট থাকলে পুনরায় ইস্যুর আবেদন লাগবে কি না দেখেছেন?');
  add('payment-check','Is your payment slip or electronic receipt ready?','ফি জমার স্লিপ বা ইলেকট্রনিক রসিদ প্রস্তুত আছে?');
 }
 return items;
}
export function conditionsComplete(slug:string,context:ContextAnswers){const config=serviceEvidence(slug);return !config||config.context_questions.every(q=>context[q.id]&&context[q.id]!=='unknown')}
import {isOfficial} from "./citizen-sources"; export function sourceKind(source:Source){return isOfficial(source.url)?"government":"secondary"}
export function improveSource(source:Source,service?:Detail):Source{if(!source.title.startsWith('Collected source'))return source;const raw=service?.raw_fields||{};const original=Array.isArray(raw.sources)?raw.sources.find((v:unknown)=>v&&typeof v==='object'&&'url' in v&&v.url===source.url) as {title?:string;agency?:string;content_date?:string}|undefined:undefined;const matching=String(raw.source_url||'')===source.url;let title=original?.title||(matching?String(raw.source_title||''):'');if(!title)title=service?service.name_en+' — original source link':source.title;const agency=original?.agency||String(raw.responsible_agency||raw.authority||source.agency||'');return {...source,title,title_bn:original?.title||undefined,agency,publication_date:original?.content_date||undefined};}
export function displayValue(value:string|null,bn:boolean){if(!value||/^\s*$/.test(value))return bn?'নিশ্চিত তথ্য নেই। মূল উৎস দেখুন।':'Not established. Check the original source.';if(/PASSPORT-DOMESTIC|fee[_ -]schedule|source-এর শর্ত|delivery period/i.test(value))return bn?'ফি ও সরবরাহের ধরন নিচের সরকারি সূচিতে দেখুন।':'See the official fee schedule below for amount and delivery category.';return feeText(value,bn)}
