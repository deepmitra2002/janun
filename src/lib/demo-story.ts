import {passportAnswer,passportId} from './passport-fee';
import {compareClaim} from './check';
import type {Detail} from './api';
import {cardGuides} from './card-guides';
import {publicSlug} from './public-path';
import {proofDocuments} from './proof';
export const birthQuery='jonmo nibondhon songsodhon',askQuery='passport korte koto taka lagbe?',claim='ই-পাসপোর্টের সাধারণ ফি ৪,০২৫ টাকা।',falseClaim='নতুন ই-পাসপোর্টের ফি মাত্র ১,০০০ টাকা';
export const guide=(slug:string)=>'/services/'+publicSlug(slug);
export const birthId='team-sami-janun-cr-002',nidId='team-sami-janun-id-002';
export const core=[
 ['পাসপোর্ট','Passport',guide(passportId)],['ফ্যামিলি কার্ড','Family Card','/cards/'+cardGuides[0].slug],
 ['জন্ম নিবন্ধন','Birth registration',guide(birthId)],['এনআইডি','NID',guide(nidId)],
 ['কৃষক কার্ড','Krishok Card','/cards/'+cardGuides[1].slug],['টিসিবি','TCB','/cards/'+cardGuides[2].slug]
];
export const demoKey='janun-demo-story-v1';
export const steps=[
 ['বাংলিশে খুঁজুন','Banglish search',birthQuery,birthQuery,'/services?q='+encodeURIComponent(birthQuery)],
 ['পাসপোর্টের ফি জিজ্ঞেস করুন','Ask the passport fee',askQuery,askQuery,'/ask?demo=fee&q='+encodeURIComponent(askQuery)],
 ['প্রস্তুতি যাচাই','Check readiness','বয়স, এলাকা ও কাগজের প্রশ্নের উত্তর দিন।','Answer the age, location and document questions.','/readiness?demo=passport'],
 ['তিনটি কার্ডের পার্থক্য','Compare three cards','কার জন্য, কী সুবিধা, কীভাবে পাবেন দেখুন।','Compare who, benefits and access.','/cards'],
 ['প্রমাণ মিলিয়ে দেখুন','Inspect evidence','পিডিএফের পৃষ্ঠা খুলুন ও উৎস মিলিয়ে নিন।','Open a PDF page and compare sources.','/proof'],
 ['আসল খরচ','Reality Check','সাভারে জন্মনিবন্ধন সংশোধনের আসল হিসাব ও নমুনা দেখুন।','View the selected Savar birth correction.','/experience?demo=savar'],
 ['দাবি যাচাই','Verify a claim',falseClaim,'Passport fee is Tk 1,000','/verify?demo=false']
];
export function demoAnswers(bn:boolean){
 const answer=passportAnswer(askQuery,bn?'bn':'en');
 const check=(input:string)=>compareClaim(input,{slug:passportId,documents:[],steps:[],eligibility:[],sources:[],conflicts:[]} as unknown as Detail,bn,false);
 return {answer,supported:check(claim),falseFee:check(falseClaim),archive:proofDocuments.find(d=>d.pages&&d.sha256)}
}
export function preferences(view:string|null,theme:string|null,framed:boolean,width:number){
 const saved=view==='desktop'||view==='tablet'||view==='mobile'?view:'mobile';
 return {view:framed?'desktop' as const:saved,theme:theme==='dark'||theme==='system'?theme:'light',compact:width<=900||saved==='tablet'&&width<1320} as const
}
export const features=[
 ['খুঁজুন ও বুঝুন','Find and understand',[
 ['হোম, কণ্ঠে প্রশ্ন, বাংলা, ইংরেজি ও বাংলিশ, জনপ্রিয় খোঁজ','Home, voice, Bangla, English, Banglish, popular searches','/'],
 ['সেবার বিভাগ','Categories','/categories'],['শিক্ষা','Education','/education'],['প্রধান ছয় সেবা','Core Six','/priority'],['স্থানীয় অফিস','Office directory','/offices'],['সহায়তা নম্বর','Helplines','/helplines'],['সব সেবা, ফিল্টার ও সাজানো','Catalogue, filters and sort','/services'],
 ['সেবার ধাপ, যোগ্যতা, যাচাইয়ের তারিখ ও পরবর্তী পর্যালোচনা যেখানে আছে','Guide, eligibility, steps, checked and review dates where listed',guide(passportId)],
 ['ফি তালিকা','Fee table',guide(passportId)+'#fees'],['কাগজ ও যা লাগবে না','Documents and what is unnecessary',guide(passportId)+'#documents'],
 ['অফিসে কী জিজ্ঞেস করবেন','Questions for the office','/recover']]],
 ['প্রশ্ন ও যাচাই','Ask and Verify',[
 ['লিখে বা বলে প্রশ্ন, নমুনা প্রশ্ন','Ask by text or voice, suggested questions','/ask'],
 ['উৎসসহ উত্তর, শুনুন, কপি, নির্দেশিকা ও প্রস্তুতি','Sourced answer, listen, copy, guide and preparation',steps[1][4]],
 ['সেবা, দাবি, ব্যক্তিগত তথ্য বাদ দিয়ে সম্মতি, ফল, প্রমাণ ও ব্যাখ্যা কপি বা শেয়ার','Choose a service, enter a claim, remove personal data, consent, verdict, evidence and copy or share the explanation','/verify']]],
 ['প্রস্তুতি ও আমার কাজ','Preparation and my work',[
 ['চেকলিস্ট, বয়স, অবস্থান ও কাগজের অগ্রগতি','Readiness, age, location and document progress','/readiness'],
 ['সংরক্ষিত নির্দেশিকা','Saved guides','/saved'],['পরিকল্পনা','Journeys','/journeys'],['আবেদনের সমস্যা','Application recovery','/recover'],
 ['ধাপে ধাপে','Guided preparation','/prepare'],['একাধিক কাজের প্রস্তুতি','Case preparation','/case'],['নথি মেলান','Document match','/documents'],['প্রস্তুতির প্যাক, প্রিন্ট ও পিডিএফ','Preparation pack, print and PDF','/workspace']]],
 ['কার্ড ও স্থানীয় সেবা','Cards and local help',[
 ['কার্ডের পার্থক্য','Compare programmes','/cards'],core[1],core[4],core[5],['সাভারের সেবা ও অফিসের প্রশ্ন','Savar services and office questions','/local-help']]],
 ['আস্থা ও প্রমাণ','Trust and evidence',[
 ['সরকারি ও অন্যান্য উৎস, যাচাইয়ের তারিখ','Government and secondary sources, check dates','/sources'],
 ['মূল পৃষ্ঠা ও SHA-256','PDF pages and SHA-256','/proof'],['আসল খরচ','Reality Check','/experience'],['সরকারি নোটিশ','Notices','/notices'],['উৎস তুলনা','Source comparison','/compare-sources'],
 ['জানুন সম্পর্কে','About','/about'],['কীভাবে কাজ করে','How it works','/docs'],['গোপনীয়তা','Privacy','/privacy'],['যোগাযোগ ও ভুল জানান','Contact and corrections','/contact'],['শর্ত','Terms','/terms'],['দায়সীমা','Disclaimer','/disclaimer'],['সহায়তা ৯৯৯ / ৩৩৩ / ১৬১২২','Helplines 999 / 333 / 16122','/#demo-footer']]],
 ['ভাষা ও প্রদর্শন','Accessibility and display',[
 ['বাংলা বা ইংরেজি, লাইট, ডার্ক, সিস্টেম, লেখার আকার, ডেটা সাশ্রয়, ডেস্কটপ, মোবাইল, ট্যাবলেট','Bangla or English, light, dark, system, text size, data saver, desktop, mobile and tablet','settings'],
 ['নির্দেশিকা শুনুন, লিংক কপি ও প্রিন্ট করুন','Listen to a guide, copy the link and print',guide(passportId)],['দ্রুত পরিচিতি','Quick tour','tour'],['আরও সুবিধা','More','/more'],['ব্যবহার করে মতামত দিন','Try and give feedback','/try'],['হালনাগাদ তথ্য','Updates','/updates'],['মূল্যায়ন','Evaluation','/evaluation']]]
] as const;
