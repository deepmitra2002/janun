import type {DemoService} from './demo';
import type {Service} from './api';
export const diuId='daffodil-international-university-admission',checked='2026-12-13';
export const admissionQuery=(q:string)=>/^(?:admission|private university admission|diu|daffodil|ড্যাফোডিল|ভর্তি)$/i.test(q.trim().normalize('NFC'));
export const university=(url:string)=>{try{return /(^|\.)daffodilvarsity\.edu\.bd$/.test(new URL(url).hostname)}catch{return false}};
export const links=[
 ['ভর্তি ও যোগ্যতা','Admission and requirements','https://daffodilvarsity.edu.bd/admission'],
 ['ডিআইইউতে আবেদন করুন','Apply directly at DIU','https://admission.daffodilvarsity.edu.bd/'],
 ['প্রোগ্রাম ও টিউশন ফি','Programmes and tuition','https://www.daffodilvarsity.edu.bd/tuition-fees'],
 ['ফি ও ছাড়ের হিসাব','Fee and waiver calculator','https://www.daffodilvarsity.edu.bd/tuition-fee-calculator'],
 ['স্প্রিং ২০২৬ ভর্তি বিজ্ঞপ্তি','Spring 2026 admission notice','https://news.daffodilvarsity.edu.bd/public/index.php/news/daffodil-international-university-admission-open-for-spring-2026-20251117-130343'],
 ['ক্যাম্পাস ও যোগাযোগ','Campus and contact','https://daffodilvarsity.edu.bd/location']
];
export function pinAdmission<T extends Service>(rows:T[],q:string,bn:boolean,descending=false){
 if(!admissionQuery(q))return rows;
 const collator=new Intl.Collator(bn?'bn':'en',{numeric:true});
 return rows.sort((a,b)=>Number(b.slug===diuId)-Number(a.slug===diuId)||(descending?-1:1)*collator.compare(bn?a.name_bn:a.name_en,bn?b.name_bn:b.name_en))
}
export const admissionCopy=(bn:boolean)=>({
 description:bn?'বেসরকারি বিশ্ববিদ্যালয়ে ভর্তির নির্দেশিকা। এটি সরকারি সেবা নয়। জানুন আবেদন জমা দেয় না বা টাকা নেয় না।':'Private university admission guide. This is not a government service. Janun does not submit applications or accept payment.',
 eligibility:bn?['স্নাতক ও স্নাতকোত্তরে ভর্তি হতে ইচ্ছুক শিক্ষার্থী।','বিভাগ অনুযায়ী পূর্ববর্তী ডিগ্রি, বিষয় ও ফলের শর্ত আলাদা। নির্বাচিত প্রোগ্রামের নিয়ম দেখুন।']:['For applicants to undergraduate and postgraduate programmes.','Check prior degrees, subjects and grades for the chosen programme.'],
 documents:bn?['এসএসসি, দাখিল, ও লেভেল বা ডিপ্লোমার সনদ ও নম্বরপত্র।','এইচএসসি, আলিম, এ লেভেল বা ডিপ্লোমার সনদ ও নম্বরপত্র।','বোর্ডের দেওয়া কপি নিন। অনলাইন কপি গ্রহণযোগ্য বলা হয়নি।','মাস্টার্সের জন্য স্নাতকের সনদ ও নম্বরপত্র সংশ্লিষ্ট বিশ্ববিদ্যালয়ের রেজিস্ট্রার দিয়ে সত্যায়িত করুন।','শিক্ষার্থী, বাবা, মা এবং প্রযোজ্য হলে স্বামী বা স্ত্রীর জাতীয় পরিচয়পত্র।','শিক্ষার্থীর দুই কপি ছবি।']:['SSC, Dakhil, O-Level or diploma certificate and marksheet.','HSC, Alim, A-Level or diploma certificate and marksheet.','Use board-issued copies, not online versions.','For a master’s degree, have the issuing university registrar attest the bachelor’s certificate and marksheet.','National IDs of the applicant, both parents and spouse if applicable.','Two applicant photographs.'],
 steps:bn?['প্রোগ্রাম ও সেমিস্টার বেছে যোগ্যতা মিলিয়ে নিন।','বর্তমান ফি, ছাড় ও শেষ তারিখ নিশ্চিত করুন।','চলতি বিজ্ঞপ্তির নথি নিয়ে ডিআইইউর পোর্টালে আবেদন করুন।','আবেদনের রসিদ রাখুন এবং পরের ধাপ ভর্তি অফিসে জেনে নিন।']:['Select a programme and term and check eligibility.','Confirm tuition, waiver terms and deadline.','Use the current checklist to apply through DIU.','Keep your receipt and ask admissions about the next step.'],
 fee:bn?'প্রোগ্রাম ও সেমিস্টারভেদে ফি বদলায়। ডিআইইউর ফি তালিকা দেখুন।':'Fees vary by programme and semester. Check DIU’s tuition page.',
 time:bn?'একক শেষ তারিখ নেই। চলতি সেমিস্টারের তারিখ ডিআইইউতে নিশ্চিত করুন।':'Check the deadline for the selected intake and programme with DIU.'
});
const copy=admissionCopy(true);
export const diu:DemoService={id:diuId,slug:diuId,name_en:'Daffodil International University (DIU) Admission',name_bn:'ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটি (DIU) ভর্তি',category:'education',status:'published',official_url:links[0][2],description_bn:copy.description,description_en:admissionCopy(false).description,steps:copy.steps,documents:copy.documents,eligibility:copy.eligibility,fees:copy.fee,processing_time:copy.time,deadline:null,authorities:['DIU Admissions'],last_verified_at:checked,sources:links.map(([title_bn,title,url],i)=>({id:diuId+'-'+i,title_bn,title,url,agency:'Daffodil International University',checked_at:checked})),conflicts:[],scope:'Private university',owner:'DIU',notes:[],raw_fields:{},search_text:'daffodil international university diu ড্যাফোডিল ভর্তি admission private university admission'};
