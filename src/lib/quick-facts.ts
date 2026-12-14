import {englishDocument,visitTimes} from './visit-copy';
import {diuId,admissionCopy} from './diu';
import {primaryLink} from "./citizen-sources";
import type {Detail} from './api';
import {displayValue} from './evidence';
import {bangla,latinDigits} from './citizen-text';
const offices:Record<string,string[]>={
 'team-sami-janun-cr-002':['Issuing birth registrar','যে ইউনিয়ন পরিষদ, পৌরসভা বা সিটি করপোরেশন সনদ দিয়েছে'],
 'team-nafiew-janun-pass-001':['Regional passport office','আঞ্চলিক পাসপোর্ট অফিস'],
 'e-mutation-application':['Assistant Commissioner (Land)','উপজেলা ভূমি অফিস • সহকারী কমিশনার (ভূমি)'],
 'team-deep-hsf-001':['Upazila or city social services office','উপজেলা বা শহর সমাজসেবা কার্যালয়']
};
export function facts(s:Detail,bn:boolean){
 const t=(a:string,b:string)=>bn?b:a;
 if(s.slug===diuId){const u=admissionCopy(bn);return {office:t('DIU Admissions, Savar','ডিআইইউ ভর্তি অফিস, সাভার'),portal:'',fee:u.fee,time:u.time,shortFee:u.fee,shortTime:u.time,documents:u.documents,passport:false}}
 const host=(url?:string)=>{try{return new URL(url||'').hostname.replace(/^www\./,'')}catch{return ''}};
 const portal=host(primaryLink(s));
 const office=offices[s.slug]?.[+bn]||[s.raw_fields?.responsible_agency,s.raw_fields?.authority,s.authorities?.[0]].find((x):x is string=>typeof x==='string'&&!!x&&x.length<85&&/[ঀ-৿]/.test(x)===bn)||portal||t('See source','মূল উৎস দেখুন');
 let fee=displayValue(s.fees,bn),time=displayValue(s.processing_time,bn);
 if(!/[০-৯0-9৳]|বিনা|ফি নেই|লাগে না|free|no fee/i.test(fee))fee=/ভেদে|ধরন|এলাকা|varies/i.test(fee)?t('Fee varies by location or type','ফি এলাকা/ধরন অনুযায়ী বদলায়'):t('Fee unpublished — confirm with the source or office','ফি প্রকাশিত নেই — মূল উৎস/অফিসে নিশ্চিত করুন');
 if(!/[০-৯0-9]|বিজ্ঞপ্তি|বরাদ্দ|তাৎক্ষণিক|সঙ্গে সঙ্গে|notice|immediate/i.test(time))time=t('No published timeline — confirm with the office','নির্দিষ্ট সময়সীমা প্রকাশিত নেই — অফিসে নিশ্চিত করুন');
 if(s.slug==='team-sami-janun-id-002')fee=t('Printed NID correction including VAT, first ৳230, second ৳345, later ৳460. Stored data only ৳115/230/345. Both types ৳345/460/575.','কার্ডের তথ্য সংশোধনে ভ্যাটসহ প্রথমবার ৳২৩০, দ্বিতীয়বার ৳৩৪৫, পরে ৳৪৬০। শুধু অন্যান্য তথ্য ৳১১৫/২৩০/৩৪৫। উভয়ই ৳৩৪৫/৪৬০/৫৭৫।');
 const documents=(s.documents||[]).map((x,i)=>bn?bangla(x):englishDocument(s.slug,i,x));
 if(s.slug==='team-sami-janun-cr-002')documents.unshift(t('Birth registration record','জন্ম নিবন্ধন সনদ'),t('Proof of the correct information','সঠিক তথ্যের প্রমাণ'));
 if(s.slug==='team-sami-janun-id-002')documents.unshift(t('Current NID','বর্তমান এনআইডি'),t('Proof of the requested change','সংশোধনের পক্ষে প্রমাণ'));
 const passport=s.slug==='team-nafiew-janun-pass-001';
 const simple=(x:string)=>x.length<=105?x:x.split(/[।\n]/)[0].length<=135?x.split(/[।\n]/)[0]:x;
 let shortFee=simple(fee),shortTime=simple(time);
 const numbers=(v:string)=>v.match(/[০-৯0-9,]+/gu)?.map(n=>bn?n:latinDigits(n))||[];
 const [first,second]=numbers(fee);
 if(passport&&/Regular|সাধারণ/.test(fee)){
  const base=fee.match(/(?:Regular|সাধারণ) ৳([০-৯,]+)/)?.[1];
  if(base)shortFee=t("From Tk "+latinDigits(base),"৳"+base+" থেকে")
 }
 if(s.slug==='team-sami-janun-cr-002'){
  if(fee.includes('জন্মতারিখ সংশোধনের আবেদন')&&second)shortFee=t("Date of birth ৳"+first+" · Other ৳"+second,"জন্মতারিখ ৳"+first+" · অন্য তথ্য ৳"+second);
  const [limit,days]=numbers(time);
  if(time.startsWith('সনদ দেওয়ার')&&days)shortTime=t("Within "+limit+" days of issue — decision in "+days+" working days",limit+" দিনের মধ্যে আবেদন করলে "+days+" কার্যদিবসে সিদ্ধান্ত");
 }
 if(s.slug==='e-mutation-application'){
  const total=fee.match(/মোট সরকারি ফি ([০-৯,]+)/)?.[1];
  if(total)shortFee=t("৳"+latinDigits(total)+" in two stages","৳"+total+" • দুই ধাপে");
 }
 if(s.slug==='team-deep-hsf-001'){
  if(fee.includes('বিনামূল্যে'))shortFee=t("Free to apply","আবেদন বিনা মূল্যে");
  if(time.includes('বরাদ্দ'))shortTime=t('Depends on selection and allocation','বাছাই ও বরাদ্দের ওপর নির্ভর করে');
 }
 if(s.slug==='team-sami-janun-id-002'||!/[০-৯0-9৳]|বিনা|free/i.test(shortFee))shortFee=fee;
 if(!bn&&visitTimes[s.slug]){
  time=visitTimes[s.slug];if(/[ঀ-৿]/.test(shortTime))shortTime=time;
  if(/[ঀ-৿]/.test(fee)){
   const fees:Record<string,string>={'team-sami-janun-cr-002':'Date of birth ৳100, other information ৳50 in Bangladesh.','e-mutation-application':'Tk 70 when applying and Tk 1,100 after approval.','team-deep-hsf-001':'Free to apply. The allowance is separate from the fee.','team-nafiew-janun-pass-001':'See the fee table by pages, validity and delivery.'};
   fee=fees[s.slug]||fee;if(/[ঀ-৿]/.test(shortFee))shortFee=fee;
  }
 }
 const label=(v:string)=>!bn&&/[ক-হ]/.test(v)?'Bangla source · '+v:v;
 return {office,portal,fee:label(fee),time:label(time),documents:documents.map(label),passport,shortFee:label(shortFee),shortTime:label(shortTime)};
}
