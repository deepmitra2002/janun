'use client';
import {primaryLink,nidNotice,nidCalc,isOfficial} from "@/lib/citizen-sources";
import {groupSources,sourceLabel} from '@/lib/citizen-sources';
import {CardFacts} from './quick-answer';
import Link from '@/components/native-link';
import {ArrowUpRight,ShieldCheck,AlertCircle,Search,ChevronRight} from 'lucide-react';
import {CategoryIcon,categoryNames} from './design';
import type {Source,Service} from '@/lib/api';
import {useLanguage} from './shell';
export function safeExternal(url:string){try{const u=new URL(url);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}}
export function displayDate(value:string|undefined|null,bn=false){if(!value)return '';const date=new Date(value);return Number.isNaN(date.valueOf())?'':new Intl.DateTimeFormat(bn?'bn-BD':'en-GB',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Asia/Dhaka'}).format(date)}
export function Loading(){const {bn}=useLanguage();return <div className="loading-state" role="status"><h2>{bn?"জানুন":"Janun"}</h2><p>{bn?'তথ্য লোড হচ্ছে…':'Loading…'}</p><div className="skeleton"/><div className="skeleton"/><div className="skeleton short"/></div>}
export function ErrorBox({message,retry,internal}:{message:string;internal?:boolean;retry?:()=>void}){const {bn}=useLanguage();return <div className="notice error" role="alert"><AlertCircle size={19}/><div><p>{internal?message:bn?'তথ্য পাওয়া যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।':/provider|configur|403|schema|fetch|parse/i.test(message)?'Please check your connection and try again.':message}</p>{retry&&<button type="button" className="button outline small" onClick={retry}>{bn?'আবার চেষ্টা করুন':'Try again'}</button>}</div></div>}
export function Empty({title,text,action}:{title?:string;text?:string;action?:React.ReactNode}){const {bn}=useLanguage();return <div className="empty"><span className="empty-icon"><Search size={28}/></span><h3>{title??(bn?'যাচাই করা তথ্য প্রস্তুত হচ্ছে':'Reviewed guidance is on its way')}</h3><p>{text??(bn?'পর্যালোচিত তথ্য এখানে প্রকাশ করা হয়। পরে আবার দেখুন অথবা সংশ্লিষ্ট সরকারি পোর্টাল দেখুন।':'Only reviewed information is published here. Please check back, or visit an official portal.')}</p>{action??<Link href="/contact" className="text-link">{bn?'সেবার পরামর্শ দিন':'Suggest a service'}<ArrowUpRight size={16}/></Link>}</div>}
export function Breadcrumbs({items}:{items:{label:string;href?:string}[]}){const {bn}=useLanguage();return <nav className="breadcrumbs" aria-label={bn?'অবস্থান':'Breadcrumb'}><ol><li><Link href="/">{bn?'হোম':'Home'}</Link></li>{items.map((x,i)=><li key={i}><ChevronRight size={13} aria-hidden="true"/>{x.href?<Link href={x.href}>{x.label}</Link>:<span aria-current="page">{x.label}</span>}</li>)}</ol></nav>}
export function SourceCards({sources}:{sources:Source[]}){
 const {bn}=useLanguage(),valid=groupSources(sources).flatMap(g=>g.pages),gov=valid.filter(s=>isOfficial(s.url)),other=valid.filter(s=>!isOfficial(s.url));
 if(valid.length&&valid.every(s=>/^https:\/\/([\w-]+\.)*daffodilvarsity\.edu\.bd(?:\/|$)/i.test(s.url)))return <section><h3>{bn?'বিশ্ববিদ্যালয়ের নিজস্ব উৎস':'Official university sources'}</h3><Links sources={valid}/></section>;
 return <>{gov.length?<section><h3>{bn?'মূল সরকারি উৎস':'Government sources'}</h3><Links sources={gov}/></section>:<p>{bn?'মূল সরকারি উৎস এখনো যাচাই করা হয়নি। সংশ্লিষ্ট সরকারি অফিসে নিশ্চিত করুন।':'Government source unconfirmed. Check with the responsible office.'}</p>}{!!other.length&&<section className="other-links"><h3>{bn?'অন্যান্য সহায়ক উৎস':'Other references'}</h3><strong>{bn?'সরকারি উৎস নয়':'Non-government sources'}</strong><Links sources={other}/></section>}</>
}
function Links({sources}:{sources:Source[]}){
 const {bn}=useLanguage();
 return <div className="source-list">{groupSources(sources).map(({domain,pages})=>{
  const first=pages[0],date=checkedDate(first);
  const label=sourceLabel(first,bn,domain,0);
  return <div key={domain} className="source-card">{isOfficial(first.url)?<ShieldCheck size={19}/>:<ArrowUpRight size={19}/>}<div>
    <a href={first.url} target="_blank" rel="noopener noreferrer"><strong>{label}<ArrowUpRight size={14}/></strong></a>
    {label!==domain&&<small>{domain}</small>}
    {date?<small>{bn?'শেষ যাচাই ':'Last checked '}{displayDate(date,bn)}</small>:<small>{bn?'আবেদনের আগে মূল উৎসে মিলিয়ে নিন।':'Confirm with the source before applying.'}</small>}
    {pages.length>1&&<details><summary>{bn?'এই উৎসের অন্য পাতা':'Other pages from this source'}</summary>
    {pages.slice(1).map((p,i)=><div key={p.url}><a href={p.url} target="_blank" rel="noopener noreferrer">{sourceLabel(p,bn,domain,i+1)} ↗</a> <small>{displayDate(checkedDate(p),bn)}</small></div>)}</details>}
  </div></div>})}</div>
}
export function ServiceCard({service:s}:{service:Service}){const {bn}=useLanguage();return <Link className="service-card" href={'/services/'+s.slug}><span className={"service-symbol symbol-"+s.category}><CategoryIcon category={s.category} size={34}/></span><div className="service-card-body"><div className="card-top"><span className="tag">{categoryNames[s.category]?.[bn?1:0]||s.category.replaceAll('-',' ')}</span></div>{s.slug==='daffodil-international-university-admission'&&<strong className="uni-badge">{bn?'DIU শিক্ষার্থীদের জন্য বিশেষভাবে রাখা':'Featured for DIU students'}</strong>}<h3>{(bn?s.name_bn:s.name_en)||s.name_en}</h3><CardFacts s={s as import('@/lib/api').Detail} bn={bn}/><span className="text-link">{bn?'নির্দেশিকা দেখুন':'View service guide'} →</span></div></Link>}

import {checkedDate} from '@/lib/fee-check';
