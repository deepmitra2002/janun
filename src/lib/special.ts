import {birthPrice,birthSource,birthTopic} from './fee-check';
import {wantsJourneys} from './journeys';
import type {Answer} from './api';
import {diu,diuId,admissionCopy} from './diu';
export const rcName=(bn:boolean)=>bn?'আসল খরচ - Reality Check':'Reality Check - Asol Kharcha';
export const tagline=(bn:boolean)=>bn?'সরকারি ফি জানুন, মানুষ আসলে কত দিল তাও জানুন':'Official fee, plus what people actually paid, waited, and were asked for.';
export const special=(bn:boolean)=>bn?'বিশেষ ফিচার':'Special feature';
export const intent=(q:string)=>!/(?:\bgd\b|জিডি|পুলিশ|police|general diary)/i.test(q)&&/reality[ -]*check|as[oh]l\s*kh?[ao]ro?(ch|c)[ao]?|actual (?:cost|price)|really paid|actually (?:pay|paid)|আসল খরচ|বাস্তব খরচ|আসলে কত দিল|report (?:my |an |your )?experience|অভিজ্ঞতা|^রিপোর্ট$|^report$/i.test(q.trim().normalize());
export const targets=['team-sami-janun-cr-002','team-nafiew-janun-pass-001','team-sami-janun-id-002','e-mutation-application','team-deep-hsf-001'];
export const rcPath=(service:string,area:string,action='')=>'/experience?'+new URLSearchParams({service,area,...action?{action}:{}}).toString();
export const samplePath=rcPath('passport','dhaka-city');
export const feeTier=(bn:boolean)=>bn?'কার্ডের তথ্য সংশোধন, ভ্যাটসহ প্রথমবার ৳২৩০, দ্বিতীয়বার ৳৩৪৫, পরে ৳৪৬০।':'Printed NID correction including VAT, first ৳230, second ৳345, later ৳460.';
export function featureAnswer(q:string,lang:string):Answer|null{
 const bn=lang==='bn'||lang==='auto'&&/[ঀ-৿]|asol|koto/i.test(q);
 const base={language:bn?'bn':'en',status:'answered',needs_clarification:false};
 if(!intent(q)&&birthTopic(q.normalize("NFC"))&&/সংশোধ|সংশোধ|correct|shongshodhon|songsodh|songshodh|shongshodh|shongshod|sonshod|sangsod/i.test(q)&&/fee|cost|কত|টাকা|ফি|খরচ|koto|taka/i.test(q))return {...base,request_id:'birth-correction-fees',sources:[birthSource],answer:birthPrice(bn)};
 if(wantsJourneys(q))return {...base,request_id:'core-six',sources:[],answer:bn?'প্রধান ছয় সেবায় পাবেন পাসপোর্ট, ফ্যামিলি কার্ড, জন্ম নিবন্ধন, এনআইডি, কৃষক কার্ড ও টিসিবির নির্দেশিকা। সেবা খুঁজুন বা ডেমো গাইড থেকে যেকোনোটি খুলুন।':'Core Six brings together Passport, Family Card, Birth Registration, NID, Krishok Card and TCB. Open a guide from Find Services or the Demo Guide.'};
 if(intent(q))return {...base,request_id:'reality-check',sources:[],answer:rcName(bn)+'\n\n'+tagline(bn)+' '+(bn?'সেবা ও এলাকা বেছে মোট খরচ, সময় ও কাগজপত্র তুলনা করুন। পাঁচটি অনুমোদিত প্রতিবেদন হলে মধ্যক দেখানো হয়। নাম প্রকাশ ঐচ্ছিক। ফোন, এনআইডি বা ঠিকানা দেবেন না।':'Choose a service and area to compare costs, days and documents. Medians require five approved reports. Your display name is optional. Leave out phone numbers, IDs and addresses.')};
 if(!/\bdiu\b|daffodil|ড্যাফোডিল|ডিআইইউ/i.test(q.normalize()))return null;
 const u=admissionCopy(bn);
 return {...base,request_id:'diu-admission',answer:[bn?diu.name_bn:diu.name_en,u.description,...u.eligibility,u.fee,u.time,bn?'স্প্রিং ২০২৬ এর আগের বিজ্ঞপ্তির নথি, চলতি শর্ত মিলিয়ে নিন।':'Historical Spring 2026 checklist. Check current terms with DIU.',...u.documents,...u.steps,bn?'ছাড় ও বৃত্তির শর্ত ক্যালকুলেটরে মিলিয়ে নিন। ড্যাফোডিল স্মার্ট সিটি, বিরুলিয়া, সাভার। ০৯৬১৭৯০১২১২':'Check the waiver calculator for eligibility. Daffodil Smart City, Birulia, Savar. 09617901212','admission@daffodilvarsity.edu.bd'].join('\n\n'),sources:diu.sources,related_services:[{slug:diuId,name_en:diu.name_en,name_bn:diu.name_bn,guide_url:'/services/'+diuId,preparation_url:'/workspace?service='+diuId}]}
}
