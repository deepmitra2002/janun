import {latinDigits} from './citizen-text';
import type {Answer} from './api';
import {serviceEvidence} from './evidence';


export const passportId='team-nafiew-janun-pass-001';
const config=serviceEvidence(passportId);
export const regular=config.fee_rows.find(r=>r.pages==='48'&&r.validity_years==='5'&&r.delivery_type==='regular'&&r.applicant_group==='domestic')!;
export const regularSource={...config.fee_source,checked_at:'2026-12-14',access_note:'Regular domestic 48-page five-year fee checked against the indexed e-Passport portal.'};
export function regularLabel(bn:boolean){
 const value=Number(regular.amount).toLocaleString(bn?'bn-BD':'en-GB');
 return bn?'সাধারণ: ৳'+value+' (৪৮ পৃষ্ঠা, ৫ বছর, ভ্যাটসহ)':'Regular: Tk '+value+' (48 pages, 5 years, VAT included)';
}
export function passportAnswer(question:string,language:string):Answer|null{
 const q=latinDigits(question.normalize('NFC')).toLowerCase();
 const speed=/super[ -]?express|সুপার|অতি জরুরি/.test(q)?'super_express':/express|urgent|joruri|jorury|জরুর[িী]|দ্রুত|এক্সপ্রেস/.test(q)?'express':/regular|ordinary|normal|সাধারণ|সাধারন|sadharon/.test(q)?'regular':'';
 const pages=q.match(/(\d+)[ -]*(?:pages?\b|p\b|পৃষ্ঠা|পাতা|pata|prishtha)/)?.[1];
 const years=q.match(/(\d+)[ -]*(?:years?\b|yrs?\b|y\b|বছর|bochor|bosor)/)?.[1]??(/ten[ -]year/.test(q)?'10':/five[ -]year/.test(q)?'5':undefined);
 const topic=/পাসপোর্ট|পাসপোট|\bpas+port\b/.test(q);
 if(!topic&&!(pages&&years&&speed&&/^(?:48|64)\b/.test(q.trim())))return null;
 if(!speed&&!/fee|cost|price|how much|koto|taka|khoroch|ফি|টাকা|খরচ|কত/.test(q))return null;
 if(/renew|lost|correction|reissue|police|জিডি|সংশোধন|পুনরায়|পুলিশ|নবায়ন|নবায়ন|হারানো|বিদেশ|abroad|mission|মিশন|চাকরি|job|visa|ভিসা|usd|overseas/.test(q))return null;
 const bn=language==='bn'||language==='auto'&&/[ঀ-৿]|koto|lagbe|joruri|korte|khoroch|bochor|pata/i.test(q);
 const rows=config.fee_rows.filter(r=>r.applicant_group==='domestic'&&(!pages||r.pages===pages)&&(!years||r.validity_years===years)&&(!speed||r.delivery_type===speed));
 const example=rows.find(r=>r.pages===(pages||(!speed||speed==='regular'?'48':'64'))&&r.validity_years===(years||(!speed||speed==='regular'?'5':'10'))&&r.delivery_type===(speed||'regular'));
 const ordered=example?[example,...rows.filter(r=>r!==example)]:rows;
 const n=(x:string)=>Number(x).toLocaleString(bn?'bn-BD':'en-GB');
 const lines=ordered.map(r=>{
  const delivery=bn?(r.delivery_type==='regular'?'সাধারণ':r.delivery_type==='express'?'এক্সপ্রেস':'সুপার এক্সপ্রেস'):r.delivery_type.replace('_',' ');
  return '৳'+n(r.amount)+' · '+n(r.pages)+(bn?' পৃষ্ঠা, ':' pages, ')+n(r.validity_years)+(bn?' বছর, ':' years, ')+delivery;
 });
 const note=bn?'বাংলাদেশে নতুন ই-পাসপোর্টের ফি, ভ্যাটসহ।':'Domestic new e-passport fees including VAT.';
 const prompt=bn?'পৃষ্ঠা, মেয়াদ ও সরবরাহের ধরন মিলিয়ে নিন।':'Check the page count, validity and delivery speed.';
 const answer=lines.length?[lines[0],note,lines.length>1?prompt:'',...lines.slice(1)].filter(Boolean).join('\n'):prompt;
 return {answer,language:bn?'bn':'en',sources:[regularSource],status:'answered',needs_clarification:!lines.length,request_id:'passport-'+(ordered[0]?.fee_id||'options'),
 related_services:[{slug:passportId,name_bn:'ই-পাসপোর্ট — নতুন আবেদন',name_en:'New e-passport application',guide_url:'/services/'+passportId,preparation_url:'/workspace?service='+passportId}]};
}
