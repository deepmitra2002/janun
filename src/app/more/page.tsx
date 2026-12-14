"use client";
import {collectionPath} from '@/lib/journeys';
import {RealityFeature} from '@/components/reality-feature';
import Link from "@/components/native-link";
import {useLanguage} from "@/components/shell";
import {MapPin,Files,LifeBuoy,Info,ChevronRight} from "lucide-react";
const groups=[
 ["Office and cards","অফিস ও কার্ড",[
 ["/local-help","Local offices","আমার এলাকার অফিস","Savar pilot for three programmes","সাভারের তিনটি কর্মসূচির ঠিকানা দেখুন"],
 ["/cards","Family, Farmer and TCB cards","ফ্যামিলি, কৃষক ও টিসিবি কার্ড","Compare the three programmes","কার জন্য কোন কার্ড জানুন"]]],
 ["Check information","তথ্য যাচাই",[
 ["/verify","Check a claim","তথ্য মিলিয়ে দেখুন","Type a claim or upload a file","লিখে বা ফাইল দিয়ে যাচাই করুন"],
 ["/sources","Sources","তথ্যের উৎস","Find original documents","তথ্য কোথা থেকে এসেছে দেখুন"],
 ["/proof","PDF evidence","পিডিএফের প্রমাণ","Search the original page","মূল নথিতে লেখা খুঁজুন"],
 ["/notices","Official notices","সরকারি নোটিশ","Review dates and changes","তারিখ ও পরিবর্তন দেখুন"]]],
 ["Help","সাহায্য",[
 ["/recover","Application problems","আবেদনের সমস্যা","Find your next step","আবেদন আটকে গেলে করণীয় জানুন"],
 ["/contact","Report an error","ভুল তথ্য জানান","Suggest a correction","যে তথ্য বদলানো দরকার তা জানান"],
 ["#help","Helplines","জরুরি নম্বর","Emergency, citizen and land services","জরুরি, সরকারি ও ভূমি সেবায় কল করুন"]]],
 ["About Janun","জানুন সম্পর্কে",[
 ["/about","How it works","কীভাবে কাজ করে","Learn about our guides","সেবা নির্দেশিকা সম্পর্কে জানুন"],
 ["/disclaimer","Limitations","সীমাবদ্ধতা","See what to confirm","কোন তথ্য অফিসে যাচাই করবেন"],
 ["/privacy","Privacy","গোপনীয়তা","Learn how data is handled","আপনার তথ্য কীভাবে ব্যবহৃত হয়"],
 ["/terms","Terms","শর্ত","Read the terms of use","ব্যবহারের নিয়ম পড়ুন"]]]
] as const;
export default function Page(){const {bn}=useLanguage();return <div className="wrap page citizen-menu"><h1>{bn?'আরও':'More'}</h1><RealityFeature bn={bn}/><section><h2>{bn?'জানুন ঘুরে দেখুন':'Explore Janun'}</h2><div><Link href={collectionPath}><strong>{bn?'প্রধান ছয় সেবা':'Core Six featured journeys'}</strong><ChevronRight size={18}/></Link></div></section>{groups.map(([en,b,items],i)=>{
 const Icon=[MapPin,Files,LifeBuoy,Info][i];
 return <section key={en}><h2><Icon/> {bn?b:en}</h2><div>{items.map(([href,title,name,desc,help])=><Link href={href} key={href}><div><strong>{bn?name:title}</strong><p>{bn?help:desc}</p></div><ChevronRight/></Link>)}</div></section>})}</div>}
