import {bangla,feeText} from './citizen-text';
import type {DemoService} from './demo';
export const problems=[
 {id:'correction',bn:'তথ্য সংশোধন করতে চাই',en:'Correct a mistake',query:'correction সংশোধন',hint:'জন্মসনদ, এনআইডি বা অন্যান্য নথি'},
 {id:'new',bn:'নতুন আবেদন করতে চাই',en:'Make a new application',query:'new registration application নতুন নিবন্ধন',hint:'প্রথমবার আবেদন বা নিবন্ধন'},
 {id:'replacement',bn:'হারানো কাগজ আবার তুলতে চাই',en:'Replace a lost document',query:'reprint duplicate replacement lost পুনর্মুদ্রণ',hint:'নতুন কপি বা প্রতিলিপি'},
 {id:'support',bn:'ভাতা বা সহায়তা খুঁজছি',en:'Find support or allowances',query:'allowance assistance support ভাতা সহায়তা',hint:'যোগ্যতা ও আবেদনপদ্ধতি'},
 {id:'delay',bn:'আবেদন আটকে গেছে',en:'Follow up an application',query:'tracking grievance complaint অভিযোগ',hint:'অগ্রগতি, যোগাযোগ ও অভিযোগ'},
 {id:'complaint',bn:'অভিযোগ করতে চাই',en:'Make a complaint',query:'complaint grievance appeal অভিযোগ',hint:'সংশ্লিষ্ট কর্তৃপক্ষের পদ্ধতি'}
];
export function problemQuery(q:string){let s=q.toLowerCase().normalize('NFC');const pairs:[RegExp,string][]=[[/জন্মসনদ|জন্মনিবন্ধন|jonmo|jonma/g,'birth জন্ম'],[/নাম ভুল|ভুল নাম|বানান ভুল|নাম বদল|thik|ভুল/g,'correction সংশোধন'],[/হারিয়ে|হারানো|hariye|lost/g,'replacement reprint duplicate'],[/বিদ্যুৎ বিল বেশি|bill beshi/g,'electricity complaint'],[/জমির কর|jomir kor/g,'land development tax'],[/নামজারি|namjari/g,'mutation'],[/nibondhon/g,'registration'],[/বয়স্ক|বয়স্ক/g,'old age allowance']];for(const [a,b] of pairs)s=s.replace(a,' '+b+' ');return s;}
export function field(s:DemoService,...keys:string[]){return keys.map(k=>(s.raw_fields||{})[k]).filter(v=>typeof v==='string'&&v.trim()).map(String).join('\n');}
export function guideFacts(s:DemoService){return {
 office:field(s,'relevant_office_information','local_office','district_office','office_location'),
 contact:field(s,'official_phone','official_email','office_contact','help_contact','contact'),
 tracking:field(s,'application_tracking_url','tracking_method'),
 collection:field(s,'collection_method','after_apply','service_delivery_method'),
 rejection:field(s,'if_rejected','correction_process'),
 complaint:field(s,'appeal_complaint','grievance_procedure','official_complaint_url'),
 online:field(s,'online_apply'),offline:field(s,'offline_apply'),
 application:field(s,'online_application_url','application_url','official_link'),
 feeNotes:field(s,'fee_conditions','extra_charges','fee_information'),
 cycle:field(s,'financial_year','cycle_or_session','programme_cycle'),
 scope:s.scope,
 };}
export function safeLink(value:string){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}}
export function escapeHtml(s:string){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));}
export function offlineGuide(original:DemoService,checked:boolean[]){
 const s={...original,documents:original.documents.map(bangla),steps:original.steps.map(bangla),eligibility:original.eligibility.map(bangla),fees:original.fees?feeText(original.fees,true):null}
 const facts=guideFacts(s);const block=(title:string,body:string)=>`<section><h2>${escapeHtml(title)}</h2><p>${escapeHtml(body||'তথ্য যাচাই বাকি / Not verified').replaceAll('\n','<br>')}</p></section>`;return `<!doctype html><html lang="bn"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(s.name_bn)} — JANUN</title><style>body{font-family:system-ui;max-width:780px;margin:32px auto;padding:20px;line-height:1.8;color:#173c35}section{border-top:1px solid #ddd}a{overflow-wrap:anywhere}.notice{background:#fff1c9;padding:16px}li{margin:12px 0}</style><h1>${escapeHtml(s.name_bn)}</h1><p>${escapeHtml(s.name_en)}</p><p class="notice">ডেমো — মানব যাচাই বাকি। আবেদনের আগে সরকারি উৎস মিলিয়ে নিন।<br>Saved ${new Date().toISOString().slice(0,10)} — this is a saved copy, not a new verification.</p>${block('আওতাভুক্ত এলাকা / Coverage',s.scope)}<h2>কাগজপত্র / Checklist</h2><ul>${s.documents.map((d,i)=>`<li>${checked[i]?'☑':'☐'} ${escapeHtml(d)}</li>`).join('')||'<li>তথ্য সংগ্রহ বাকি / Not collected</li>'}</ul>${block('আবেদনের ধাপ / Steps',s.steps.join('\n'))}${block('যোগ্যতা / Eligibility',s.eligibility.join('\n'))}${block('সংগৃহীত ফি / Collected fee',s.fees||'')}${block('সময় / Processing time',s.processing_time||'')}${block('অফিস / Office',facts.office+'\n'+facts.contact)}${block('আবেদনের পর / After applying',facts.tracking+'\n'+facts.collection)}${block('সমস্যা / Problems',facts.rejection+'\n'+facts.complaint)}${block('সীমাবদ্ধতা / Limitations',s.notes.join('\n'))}<h2>উৎস / Sources</h2><ul>${s.sources.map(a=>safeLink(a.url)?`<li><a href="${escapeHtml(a.url)}">${escapeHtml(a.url)}</a></li>`:'').join('')}</ul></html>`;}
export function downloadFile(name:string,content:string,type='text/html;charset=utf-8'){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
