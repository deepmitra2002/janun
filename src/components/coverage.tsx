'use client';
import {useLanguage} from './language';
import Link from './native-link';
import {proofDocuments} from '@/lib/proof';
// December 14 published catalogue snapshot, independent of the active search filter.
export const coverage={guides:270,preparation:244,links:700,government:441,pdf:65,archives:proofDocuments.length};
export function Coverage(){
 const {bn}=useLanguage(),n=(v:number)=>v.toLocaleString(bn?'bn-BD':'en-GB'),c=coverage;
 return <p className="catalogue-scope janun-coverage">{bn?
 n(c.guides)+'টি নির্দেশিকার মধ্যে '+n(c.preparation)+'টিতে প্রস্তুতির তালিকা আছে। '+n(c.links)+'টি উৎসের মধ্যে '+n(c.government)+'টি সরকারি। '+n(c.pdf)+'টি পিডিএফ লিংকের মধ্যে '+n(c.archives)+'টি নথির কপি জানুনে সংরক্ষিত।':
 n(c.guides)+' guides, '+n(c.preparation)+' with preparation checklists. '+n(c.government)+' of '+n(c.links)+' sources are government links. Of '+n(c.pdf)+' PDF links, '+n(c.archives)+' documents have archived copies in Janun.'}</p>
}
export function CitizenGuide({updates=false}:{updates?:boolean}){
 const {bn}=useLanguage();
 return <div className="wrap page"><h1>{updates?(bn?'জানুনে নতুন কী':'What’s new in Janun'):bn?'জানুন ব্যবহার করুন':'Using Janun'}</h1>
 {updates&&<p>{bn?'এখন পাসপোর্টের ফি মেলাতে পৃষ্ঠা, মেয়াদ ও সরবরাহের ধরন লিখতে পারেন। জন্ম নিবন্ধন সংশোধনের ফি জানতে কোন তথ্য বদলাবেন তা লিখুন।':'To check a passport fee, include the page count, validity and delivery speed. For birth registration corrections, specify which field needs changing.'}</p>}<Coverage/>
 {[
 ['/services','সেবা খুঁজুন','Find a service','কাজের নাম বাংলায়, ইংরেজিতে বা বাংলিশে লিখুন। সঠিক সেবা বেছে ফি ও কাগজপত্র দেখুন।','Search in Bangla, English or Banglish. Choose the exact service to see fees and documents.'],
 ['/readiness','প্রস্তুতি নিন','Prepare for your visit','প্রশ্নের উত্তর দিয়ে প্রয়োজনীয় কাগজের তালিকা মিলিয়ে নিন।','Answer questions to check which documents apply to you.'],
 ['/verify','দাবি যাচাই করুন','Check a claim','নির্দিষ্ট ফি ও সেবার ধরন লিখুন। ব্যক্তিগত তথ্য বাদ দিন।','Include the service variant and the quoted fee. Leave out personal information.'],
 ['/sources','সরকারি উৎস দেখুন','Find a source','প্রকাশক, তারিখ ও শর্ত দেখে নিন।','Check the issuing authority, date and conditions.'],
 ['/proof','মূল নথি পড়ুন','Read archived PDFs','নথির নাম বা শব্দ দিয়ে মূল পৃষ্ঠা খুঁজুন।','Search a title or phrase to open the relevant page.'],
 ['/experience','অভিজ্ঞতা জানান','Report a visit','সেবা ও এলাকা বেছে খরচ জানান। নাম গোপন রাখতে পারেন।','Select the service and area, then report costs. You can hide your name.']
 ].map(([url,b,e,bd,en])=><section className="panel" key={url}><h2><Link href={url}>{bn?b:e} →</Link></h2><p>{bn?bd:en}</p></section>)}</div>
}
