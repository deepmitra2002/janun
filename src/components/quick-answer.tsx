"use client";
import {MiniComparison} from './reality-feature';
import {cases} from '@/lib/reality';
import {targets,rcName} from '@/lib/special';
import {primaryLink,nidNotice,nidCalc,isOfficial} from "@/lib/citizen-sources";
import {regularLabel} from '@/lib/passport-fee';
import {useState} from 'react';
import {Volume2,ClipboardCheck,Printer,Clock,MapPin,FileText,Coins,ExternalLink} from 'lucide-react';
import type {Detail} from '@/lib/api';
import {facts} from '@/lib/quick-facts';
import {SaveGuide} from './save-guide';
import {safeExternal} from './common';
export function Listen({text,bn}:{text:string;bn:boolean}){
 const [active,set]=useState(false),[error,fail]=useState(false);
 function toggle(){
  if(!window.speechSynthesis)return fail(true);
  speechSynthesis.cancel();if(active)return set(false);
  const voice=new SpeechSynthesisUtterance(text);
  voice.lang=/[ঀ-৿]/.test(text)?'bn-BD':'en-GB'; voice.rate=.9;
  voice.onend=()=>set(false);voice.onerror=e=>{set(false);if(!['canceled','interrupted'].includes(e.error))fail(true)};
  set(true);speechSynthesis.speak(voice);
 }
 return <><button type="button" onClick={toggle} aria-pressed={active}><Volume2 size={18}/>{active?(bn?'থামুন':'Stop'):(bn?'শুনুন':'Listen')}</button>{error&&<small role="status">{bn?'এই যন্ত্রে শোনা যাচ্ছে না। নিচের লেখাটি পড়ুন।':'Audio unavailable. Read the text below.'}</small>}</>
}
export function CardFacts({s,bn}:{s:Detail;bn:boolean}){
 if(!s.sources)return null;
 const f=facts(s,bn);
 return <div className="quick-lines">{[[Coins,f.shortFee],[Clock,f.shortTime],[MapPin,f.office]].map(([I,x],i)=>{const Icon=I as typeof Coins;return <div key={i}><Icon size={17}/><span>{String(x)}</span></div>})}</div>
}
export function QuickAnswer({showLink=true,s,bn,sources,reset}:{showLink?:boolean;reset:()=>void;s:Detail;bn:boolean;sources:()=>void}){
 const f=facts(s,bn),t=(a:string,b:string)=>bn?b:a;
 const link=safeExternal(primaryLink(s));
 const date=s.slug==='team-sami-janun-id-002'?'2026-12-13':s.fieldReview?.checked||s.last_verified_at||s.source_confirmed_at;
 const fmt=date?.slice(0,10).split('-').reverse().join('/');
 const correction=['team-sami-janun-id-002','team-sami-janun-cr-002'].includes(s.slug);
 const docs=f.documents.slice(0,correction?2:3).join(' • ');
 const audio=[bn?s.name_bn:s.name_en,f.fee,f.time,f.office,...f.documents].join('. ');
 return <section className="quick-answer">
 <div className="quick-meta"><span>{t('Last checked','শেষ যাচাই')} {fmt?(bn?fmt.replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[+d]):fmt):t('Pending','বাকি')}</span><button onClick={sources}>{t('Sources','উৎস দেখুন')} ↗</button></div>
 <h1>{bn?s.name_bn:s.name_en}</h1>
 {s.fieldReview?.confidence==='low'&&<strong className="caution">{t('Confirm with the office before payment','টাকা দেওয়ার আগে অফিসে নিশ্চিত করুন')}</strong>}
 {s.fieldReview?.status==='filled-local-variation'&&<p>{s.fieldReview.area||t('Varies by area','এলাকাভেদে ভিন্ন')}</p>}
 <div className="quick-grid">{[s.slug==='daffodil-international-university-admission'?t('Tuition fees','টিউশন ফি'):t('Official fee','সরকারি ফি'),t('Time','সময়'),t('Where to go','কোথায় যাবেন'),t('Bring','কী নেবেন')].map((label,i)=>{
 const Icon=[Coins,Clock,MapPin,FileText][i],full=[f.fee,f.time,f.office,docs][i],brief=[f.shortFee,f.shortTime,f.office,!correction&&docs.length>84?docs.slice(0,80)+'…':docs][i];
 return <div key={label}><Icon size={20}/><div><small>{label}</small>{' '}{i===0&&f.passport?<><strong>{regularLabel(bn)}</strong><a onClick={reset} href="#fees">{t("See fee table","ফি তালিকা দেখুন")} ↓</a></>:<><strong>{brief||t('Check the source','উৎসে মিলিয়ে নিন')}</strong>{i===3?<a onClick={reset} href="#documents">{t('All documents','সব কাগজ দেখুন')} ↓</a>:brief!==full&&<details><summary>{t('Details','বিস্তারিত')}</summary>{full}</details>}</>}</div></div>
 })}</div>
 {showLink&&s.slug==='team-sami-janun-id-002'&&<p><a className="text-link" href={nidNotice} target="_blank" rel="noreferrer">{t("Election Commission fee schedule","নির্বাচন কমিশনের ফি তালিকা")}</a> · <a className="text-link" href={nidCalc} target="_blank" rel="noreferrer">{t("Calculate with VAT","ভ্যাটসহ ফি হিসাব করুন")}</a></p>}
 {showLink&&link&&<a className="quick-source" target="_blank" rel="noopener noreferrer" href={link}>{t('Original source','মূল উৎস')} · {f.portal}<ExternalLink size={16}/></a>}
 {targets.includes(s.slug)&&<a className="rc-mini" href="#experience" onClick={reset}><strong>{rcName(bn)} ↓</strong><MiniComparison bn={bn} task={cases(s.slug)[0]}/></a>}
 <div className="quick-actions"><Listen text={audio} bn={bn}/><a onClick={reset} href="#checklist"><ClipboardCheck size={18}/>{t('Checklist','চেকলিস্ট')}</a><SaveGuide key={s.slug} service={s}/><button onClick={()=>window.print()}><Printer size={18}/>{t('Print / PDF','প্রিন্ট / PDF')}</button></div>
 {s.slug==='team-deep-hsf-001'&&f.fee.includes('ভাতা পান')&&<p>{f.fee.split('নয়:').at(-1)}</p>}
 </section>
}
