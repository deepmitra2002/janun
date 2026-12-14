'use client';
import {useState} from 'react';
import {Files,ShieldCheck} from 'lucide-react';
import {useLanguage} from './shell';
import {DocumentExtractor} from './document-extractor';
import {compareDocumentField} from '@/lib/preparation';

type Fields={name:string;birthDate:string;parent:string};
const empty:Fields={name:'',birthDate:'',parent:''};
export function DocumentCompare(){const demoMode=useContext(DemoMode);
 const {bn}=useLanguage();const t=(en:string,b:string)=>bn?b:en;
 const [first,setFirst]=useState<Fields>({...empty}),[second,setSecond]=useState<Fields>({...empty}),[show,setShow]=useState(false);
 const [resetKey,setResetKey]=useState(0);
 const labels:Record<keyof Fields,string>={name:t('Full name','পুরো নাম'),birthDate:t('Date of birth','জন্ম তারিখ'),parent:t('Parent’s name','পিতা বা মাতার নাম')};
 const fields=Object.keys(labels) as (keyof Fields)[];
 function sample(){setResetKey(old=>old+1);setFirst({name:'Demo Citizen',birthDate:'2000-01-15',parent:'Demo Parent'});setSecond({name:'Demo Citzen',birthDate:'2000-01-15',parent:'Demo Parent'});setShow(true)}
 return <div className="wrap page document-compare"><div className="eyebrow">{t('DOCUMENT PREPARATION','নথির প্রস্তুতি')}</div><h1>{t('Spot details to check.','তথ্যের অমিল খুঁজে দেখুন।')}</h1><p className="page-intro">{t('Compare the details written on two documents before preparing an application.','আবেদনের প্রস্তুতির আগে দুটি নথিতে লেখা তথ্য তুলনা করুন।')}</p>
 <div className="privacy-strip"><ShieldCheck size={23}/><p>{t('The comparison runs in your browser. These fields are kept only while this page is open.','তুলনা আপনার ব্রাউজারেই হয়। এই পৃষ্ঠা খোলা থাকাকালীন তথ্য থাকে।')}</p></div>
 <div className="guide-actions">{demoMode&&<button className="button outline" onClick={sample}>{t('Try a fictional example','কাল্পনিক উদাহরণ দেখুন')}</button>}<a href="/journeys" className="button outline">{t('Open my preparation plan','আমার প্রস্তুতির পরিকল্পনা')}</a></div>
 <form onSubmit={e=>{e.preventDefault();setShow(true)}}><div className="document-grid">{[0,1].map(index=>{const value=index?second:first;return <section className="panel" key={index}><Files size={25}/><h2>{index?t('Second document','দ্বিতীয় নথি'):t('First document','প্রথম নথি')}</h2><DocumentExtractor key={resetKey+'-'+index} index={index} onEdit={()=>setShow(false)} onApply={extracted=>{(index?setSecond:setFirst)(old=>({...old,...Object.fromEntries(Object.entries(extracted).filter(([,value])=>value))}));setShow(false)}}/>{fields.map(field=><label key={field} htmlFor={`document-${index}-${field}`}>{labels[field]}<input id={`document-${index}-${field}`} autoComplete="off" type={field==='birthDate'?'date':'text'} maxLength={160} value={value[field]} onChange={e=>{(index?setSecond:setFirst)(old=>({...old,[field]:e.target.value}));setShow(false)}}/></label>)}</section>})}</div><div className="guide-actions"><button className="button dark" disabled={!fields.some(field=>first[field]||second[field])}>{t('Compare details','তথ্য তুলনা করুন')}</button><button type="button" className="button outline" onClick={()=>{setResetKey(old=>old+1);setFirst({...empty});setSecond({...empty});setShow(false)}}>{t('Clear all details','সব তথ্য মুছুন')}</button></div></form>
 {show&&<section className="panel" aria-live="polite"><h2>{t('Your comparison','আপনার তুলনার ফল')}</h2>{fields.map(field=>{const status=compareDocumentField(first[field],second[field]);return <article className={`comparison-row ${status}`} key={field}><strong>{labels[field]}</strong><span>{status==='matches'?t('Text matches','লেখা মিলে গেছে'):status==='differs'?t('Details differ — check the originals','তথ্যে অমিল — মূল নথি দেখুন'):t('Enter both values to compare','তুলনার জন্য দুটি মান লিখুন')}</span></article>})}<p>{t('Comparison ignores letter case, repeated spaces and Bangla versus English digits. Names in different scripts require manual review. Confirm any correction process using the relevant service guide.','তুলনায় বড়-ছোট অক্ষর, বাড়তি ফাঁক ও বাংলা-ইংরেজি সংখ্যার পার্থক্য উপেক্ষা করা হয়। ভিন্ন লিপির নাম নিজে মিলিয়ে দেখুন। সংশোধনের প্রক্রিয়া সংশ্লিষ্ট গাইডে নিশ্চিত করুন।')}</p></section>}
 <p className="notice">{t('This is a text consistency check. The responsible authority determines document validity and application acceptance.','এটি লেখার সামঞ্জস্য পরীক্ষা। নথির বৈধতা ও আবেদন গ্রহণের সিদ্ধান্ত সংশ্লিষ্ট কর্তৃপক্ষের।')}</p></div>;
}

import {useContext} from 'react';import {DemoMode} from './report-demos';
