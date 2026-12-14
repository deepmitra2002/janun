import {latinDigits} from './citizen-text';
import type {Answer} from './api';
import {serviceEvidence} from './evidence';
import {isPassportFee} from './service-search';

export const passportId='team-nafiew-janun-pass-001';
const config=serviceEvidence(passportId);
export const regular=config.fee_rows.find(r=>r.pages==='48'&&r.validity_years==='5'&&r.delivery_type==='regular'&&r.applicant_group==='domestic')!;
export const regularSource={...config.fee_source,checked_at:'2026-12-14',access_note:'Regular domestic 48-page five-year fee checked against the indexed e-Passport portal.'};
export function regularLabel(bn:boolean){
 const value=Number(regular.amount).toLocaleString(bn?'bn-BD':'en-GB');
 return bn?'সাধারণ: ৳'+value+' (৪৮ পৃষ্ঠা, ৫ বছর, ভ্যাটসহ)':'Regular: Tk '+value+' (48 pages, 5 years, VAT included)';
}
export function passportAnswer(question:string,language:string):Answer|null{
 const q=latinDigits(question).toLowerCase();
 const specific=/64[ -]*(?:pages?|পৃষ্ঠা)/.test(q)&&/10[ -]*(?:years?|বছর)/.test(q)&&/express|এক্সপ্রেস/.test(q)&&!/super|সুপার|abroad|বিদেশ|usd|mission|regular|সাধারণ|48|\b5\b/.test(q);
 const express=specific&&config.fee_rows.find(r=>r.pages==='64'&&r.validity_years==='10'&&r.delivery_type==='express'&&r.applicant_group==='domestic');
 if(!express&&(!isPassportFee(question)||/(?:64|10[ -]*(?:years?|বছর)|express|এক্সপ্রেস|abroad|বিদেশ|usd|mission)/.test(q)))return null;
 const bn=language==='bn'||(language==='auto'&&/[ঀ-৿]|koto|lagbe/i.test(question));
 const amount=express&&Number(express.amount).toLocaleString(bn?'bn-BD':'en-GB');
 return {answer:express?(bn?'বাংলাদেশে ৬৪ পৃষ্ঠা, ১০ বছর, এক্সপ্রেস ই-পাসপোর্টের ফি ভ্যাটসহ ৳'+amount+'।':'Domestic e-passport, 64 pages, 10 years, express delivery, VAT included · Tk '+amount):regularLabel(bn)+(bn?'।\n\nবাংলাদেশে নতুন ই-পাসপোর্টের জন্য এই ফি। পৃষ্ঠা, মেয়াদ বা সরবরাহের ধরন বদলালে ফি বদলায়।':' for a new e-passport in Bangladesh.\n\nFees depend on page count, validity and delivery speed.'),
 language:bn?'bn':'en',sources:[express?config.fee_source:regularSource],status:'answered',needs_clarification:false,request_id:'passport-'+(express||regular).fee_id,
 related_services:[{slug:passportId,name_bn:'ই-পাসপোর্ট — নতুন আবেদন',name_en:'New e-passport application',guide_url:'/services/'+passportId,preparation_url:'/workspace?service='+passportId}]};
}
