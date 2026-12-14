'use client';
import {useEffect,useState} from 'react';
import {useLanguage} from './shell';
import type {EvidenceSource} from '@/lib/guided';
type Record={source:EvidenceSource;version:number;note:string;updatedAt:string};
export function SourceReview(){
 const {bn}=useLanguage();const t=(en:string,b:string)=>bn?b:en;
 const [feedback,setFeedback]=useState<{id:string;message:string;createdAt:string}[]>([]);
 const [records,setRecords]=useState<Record[]>([]),[selected,setSelected]=useState(''),[form,setForm]=useState({quote:'',explanation_en:'',explanation_bn:'',observedAt:'',note:''}),[notice,setNotice]=useState(''),[locked,setLocked]=useState(false),[busy,setBusy]=useState(false);
 async function load(){try{const response=await fetch('/api/source-review',{cache:'no-store'});const body=await response.json() as {sources:Record[];feedback?:typeof feedback;detail?:string};if(!response.ok){setLocked(response.status===403);throw new Error(body.detail)}setRecords(body.sources);setFeedback(body.feedback||[]);setLocked(false);setNotice('')}catch(e){setNotice((e as Error).message)}}
 useEffect(()=>{void load()},[]);
 function choose(id:string){setSelected(id);const record=records.find(item=>item.source.id===id);if(record)setForm({quote:record.source.quote,explanation_en:record.source.explanation_en,explanation_bn:record.source.explanation_bn,observedAt:record.source.observedAt,note:''})}
 async function publish(){const record=records.find(item=>item.source.id===selected);if(!record)return;setBusy(true);try{const response=await fetch('/api/source-review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,id:selected,expectedVersion:record.version})});const body=await response.json() as {detail?:string};if(!response.ok)throw new Error(body.detail||'Could not publish');await load();setSelected('');setNotice(t('Source review published. Saved plans will detect the new revision.','উৎসের পর্যালোচনা প্রকাশিত হয়েছে। সংরক্ষিত পরিকল্পনায় নতুন সংস্করণ শনাক্ত হবে।'))}catch(e){setNotice((e as Error).message)}finally{setBusy(false)}}
 return <div className="wrap page source-review"><div className="eyebrow">{t('OWNER SOURCE REVIEW','মালিকের উৎস পর্যালোচনা')}</div><h1>{t('Publish an evidence update.','প্রমাণের হালনাগাদ প্রকাশ করুন।')}</h1><p>{t('Open the original form, verify the selected excerpt and record the review. Every publication creates a new revision.','মূল ফরম খুলে অংশটি যাচাই করে পর্যালোচনা লিখুন। প্রতিটি প্রকাশে নতুন সংস্করণ তৈরি হয়।')}</p>{records.length>0&&!locked&&<RealityReview/>}{locked?<a className="button dark" href="/signin-with-chatgpt?return_to=%2Fsource-review" target="_top">{t('Sign in with the owner account','মালিকের অ্যাকাউন্টে সাইন ইন')}</a>:<form className="panel" onSubmit={e=>{e.preventDefault();void publish()}}><label>{t('Source requirement','উৎসভিত্তিক প্রস্তুতি')}<select value={selected} onChange={e=>choose(e.target.value)} required><option value="">{t('Select a source','উৎস বেছে নিন')}</option>{records.map(item=><option key={item.source.id} value={item.source.id}>{item.source.id} · v{item.version}</option>)}</select></label>{selected&&<><a href={records.find(item=>item.source.id===selected)?.source.url} target="_blank" rel="noopener noreferrer">{t('Open original source','মূল উৎস খুলুন')}</a>{(['quote','explanation_en','explanation_bn','observedAt','note'] as const).map(key=><label key={key}>{({quote:'Exact source excerpt',explanation_en:'Explanation in English',explanation_bn:'বাংলায় ব্যাখ্যা',observedAt:'Date actually reviewed',note:'What changed and why'})[key]}{key==='observedAt'?<input type="date" required value={form[key]} onChange={e=>setForm(old=>({...old,[key]:e.target.value}))}/>:<textarea required maxLength={1200} rows={3} value={form[key]} onChange={e=>setForm(old=>({...old,[key]:e.target.value}))}/>}</label>)}<button className="button dark" disabled={busy}>{busy?t('Publishing…','প্রকাশ হচ্ছে…'):t('Publish reviewed update','পর্যালোচিত হালনাগাদ প্রকাশ')}</button></>}</form>}<p role="status">{notice}</p>{!locked&&records.length>0&&<section className="panel"><h2>{t('Task trial feedback','কাজের পরীক্ষার মতামত')}</h2><p>{t('Latest 50 self-reported results. These are user comments, not independently measured study outcomes.','সর্বশেষ ৫০টি নিজের জানানো ফল। এগুলো ব্যবহারকারীর মতামত; স্বাধীনভাবে মাপা গবেষণার ফল নয়।')}</p>{feedback.length?feedback.map(item=><article className="feedback-item" key={item.id}><small>{item.createdAt} · {item.id}</small><p style={{whiteSpace:'pre-wrap'}}>{item.message}</p></article>):<p>{t('No task feedback received yet.','এখনো পরীক্ষার মতামত আসেনি।')}</p>}</section>}<div className="guide-actions"><a className="button outline" href="/compare-sources">{t('Review PDF relationships','PDF-এর সম্পর্ক পর্যালোচনা')}</a><a className="button outline" href="/prepare">{t('Open guided preparation','প্রশ্নভিত্তিক প্রস্তুতি খুলুন')}</a><button className="button outline" onClick={()=>void load()}>{t('Reload reviews','পর্যালোচনা আবার দেখুন')}</button></div></div>;
}

import {CostBadge} from './report-badge';
import {costLabels} from '@/lib/report-examples';
import {monthNow} from '@/lib/reality';
function ReviewDetails({notes,bn}:{notes:string;bn:boolean}){
 let data;
 try{data=JSON.parse(notes)}catch{return <span>{notes}</span>}
 if(!data||typeof data!=='object')return <span>{notes}</span>;
 return <>
 {data.risk&&<CostBadge bn={bn} risk={data.risk}/>}
 <strong>{data.anonymous?(bn?'নাম প্রকাশে অনিচ্ছুক':'Anonymous'):data.displayName}</strong>
 <p>{data.office} · {data.story} {data.other}</p>
 {Array.isArray(data.cost)&&<p>{data.cost.map((v:number,i:number)=>costLabels[i]?.[bn?0:1]+' ৳'+v).join(' · ')}</p>}
 {data.mismatch&&<p>{bn?'যোগফল মেলেনি':'Breakdown differs from total'}</p>}
 {data.publicConsent&&<small>{bn?'প্রকাশের আগে ব্যক্তিগত নম্বর বা ঠিকানা আছে কি না দেখুন।':'Check for private identifiers or addresses before publishing.'}</small>}
 </>
}
function RealityReview(){
 const {bn}=useLanguage(),t=(en:string,b:string)=>bn?b:en
 type Row={id:string;service:string;area:string;month:string;amount:number;days:number;status:string;other:string;outcome:string;documents:string[]}
 const [rows,set]=useState<Row[]>(),[page,move]=useState(0),[error,fail]=useState(false)
 async function review(p:number,row?:Row,approve=false){
 try{
 const url='/api/reality?review=1&page='+p
 if(row&&!(await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:row.id,status:approve||row.status==='hidden'?'visible':'hidden'})})).ok)throw Error()
 const response=await fetch(url,{cache:'no-store'})
 if(!response.ok)throw Error()
 set(await response.json() as Row[]);move(p);fail(false)
 }catch{fail(true)}
 }
 return <section className="panel"><button className="button outline" onClick={()=>review(0)}>{t('Review Reality Check reports','আসল খরচের তথ্য পর্যালোচনা')}</button>
 {error&&<p role="alert">{t('Review unavailable.','তথ্য পাওয়া যাচ্ছে না।')}</p>}
 {rows?.length===0&&<p>{t('No reports','কোনো তথ্য নেই')}</p>}
 {rows?.map(r=><article key={r.id}><p>{r.service} · {r.area} · {r.month} · ৳{r.amount} · {r.days} {t('days','দিন')} · {r.outcome} · {r.documents.join(', ')}</p>{r.month>monthNow()&&<b>{t('Future month','আসন্ন মাসের তথ্য')}</b>}<ReviewDetails notes={r.other} bn={bn}/>
 {r.status==='pending'&&<button className="button dark" onClick={()=>review(page,r,true)}>{t('Approve pending report','অপেক্ষমাণ প্রতিবেদন অনুমোদন করুন')}</button>}<button className="button outline" onClick={()=>review(page,r)}>{r.status==='hidden'?t('Restore','ফিরিয়ে আনুন'):t('Hide','লুকান')}</button></article>)}
 {page>0&&<button className="button outline" onClick={()=>review(page-1)}>{t('Previous','আগের')}</button>}
 {rows?.length===50&&<button className="button outline" onClick={()=>review(page+1)}>{t('Next','পরের')}</button>}</section>
}
