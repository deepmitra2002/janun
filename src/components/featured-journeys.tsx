'use client';
import {BookOpen,UsersRound,FileCheck2,IdCard,Leaf,ShoppingBasket,ChevronRight,ChartNoAxesColumn} from 'lucide-react';
import Link from './native-link';
import {useLanguage} from './language';
import {core} from '@/lib/demo-story';
import {collectionPath} from '@/lib/journeys';

const icons=[BookOpen,UsersRound,FileCheck2,IdCard,Leaf,ShoppingBasket];
const notes=[
 ['নতুন ই-পাসপোর্টের আবেদন','Apply for a new e-passport'],
 ['কারা পাবেন ও কী সুবিধা আছে','Check eligibility and benefits'],
 ['জন্মসনদের তথ্য সংশোধন','Correct a birth certificate'],
 ['পরিচয়পত্রের তথ্য সংশোধন','Correct details on your ID'],
 ['কৃষি সহায়তার তথ্য','Explore support for farmers'],
 ['ভর্তুকি মূল্যে পণ্য কেনার তথ্য','Learn about subsidised goods']
];
export function BrowseLinks({active=false,category=false}:{active?:boolean;category?:boolean}){
 const {bn}=useLanguage();
 return <nav className="journey-nav" aria-label={bn?'সেবা দেখুন':'Browse services'}>
  {!category&&<div>
   <Link href="/services" aria-current={!active?'page':undefined}>{bn?'সব সেবা':'All services'}</Link>
   <Link href={collectionPath} aria-current={active?'page':undefined}>{bn?'প্রধান ছয় সেবা':'Core Six'}</Link>
  </div>}
  <Link href="/experience" className="journey-reality"><ChartNoAxesColumn size={17}/>{bn?'আসল খরচ':'Reality Check'}</Link>
 </nav>
}
export function FeaturedJourneys(){
 const {bn}=useLanguage(),i=bn?0:1;
 return <div className="wrap page featured-journeys">
  <BrowseLinks active/>
  <h1>{bn?'বাছাই করা সেবা':'Featured journeys'}</h1>
  <p>{bn?'প্রধান ছয় সেবা · আবেদন ও কার্ডের নির্দেশিকা':'Core Six · Application and card guides'}</p>
  <div className="journey-grid">{core.map((entry,j)=>{
   const Icon=icons[j];
   return <Link href={entry[2]} key={entry[2]}>
    <Icon size={24} aria-hidden/><span><strong>{entry[i]}</strong><small>{notes[j][i]}</small></span><ChevronRight size={18} aria-hidden/>
   </Link>
  })}</div>
 </div>
}
