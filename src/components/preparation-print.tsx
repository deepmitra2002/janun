'use client';
import {useContext,useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {QRCodeSVG} from 'qrcode.react';
import type {Detail} from '@/lib/api';
import {publicSlug} from '@/lib/public-path';
import {cases} from '@/lib/reality';
import {facts} from '@/lib/quick-facts';
import {DemoMode} from './report-demos';
export function PreparationPrint({service,bn}:{service:Detail;bn:boolean}){
 const demo=useContext(DemoMode),dialog=useRef<HTMLDialogElement>(null);
 const [url,setUrl]=useState(''),[name,setName]=useState('');
 const data=facts(service,bn);
 const task=cases(service.slug)[0], [area,setArea]=useState('');
 const [summary,update]=useState('');
 useEffect(()=>{
  if(!area||!task)return;
  const controller=new AbortController();
  fetch('/api/reality?service='+encodeURIComponent(task)+'&area='+area,{signal:controller.signal,cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json() as Promise<import('@/app/api/reality/route').Result>}).then(({real})=>{
   if(controller.signal.aborted)return;
   const n=(v:number)=>v.toLocaleString(bn?'bn-BD':'en-GB');
   update((bn?'অনুমোদিত প্রতিবেদন ':'Approved reports ')+n(real.n)+(real.n>=5&&real.stats?(bn?' · মধ্যক ৳':' · Median ৳')+n(real.stats.amount.median):bn?' · অন্তত ৫টি প্রয়োজন।':' · At least five needed.'));
  }).catch(()=>{if(!controller.signal.aborted)update(bn?'তথ্য পাওয়া যায়নি।':'Reports unavailable.')});
  return ()=>controller.abort();
 },[area,task,bn]);
 const place=area==='savar'?(bn?'সাভার':'Savar'):(bn?'ঢাকা শহর':'Dhaka city');
 const sheet=<section className="prep-sheet">
 <QRCodeSVG size={108} marginSize={4} value={url||service.slug}/>
 <h2>{bn?'জানুন · প্রস্তুতির তালিকা':'Janun · Preparation checklist'}</h2>
 {demo&&<strong>{bn?'ডেমো · আসল প্রতিবেদন নয়':'DEMO · Example only'}</strong>}
 <h3>{bn?service.name_bn:service.name_en}</h3>
 {name&&<p>{name}</p>}
 <p>{bn?'ফি':'Fee'} · {data.fee}</p>
 <h3>{bn?'প্রয়োজনীয় নথি':'Documents'}</h3>
 {data.documents.map((d,i)=><p key={i}>□ {d}</p>)}
 {!data.documents.length&&<p>{bn?'নথির তালিকা সংশ্লিষ্ট অফিসে নিশ্চিত করুন।':'Confirm documents with the issuing office.'}</p>}
 <p>{bn?'আসল খরচ':'Reality Check'} · {task==='birth'&&(bn?'জন্মতারিখ ছাড়া সংশোধন · ':'Non-DOB correction · ')}{!task?(bn?'এই সেবায় তথ্য নেই।':'No reports for this service.'):!area?(bn?'এলাকা বেছে নিন।':'Select an area for local costs.'):place+' · '+(summary||(bn?'লোড হচ্ছে…':'Loading…'))}</p>
 <small>{url}</small></section>;
 return <><button className="text-link no-print" onClick={()=>{setUrl(new URL('/services/'+encodeURIComponent(publicSlug(service.slug)),location.origin).href);dialog.current?.showModal()}}>{bn?'প্রস্তুতি প্রিন্ট করুন':'Print preparation'}</button>
 <dialog className="prep-preview" ref={dialog} aria-label={bn?'প্রিন্টের পূর্বরূপ':'Print preview'} onClose={()=>setName('')}>
 <div className="no-print"><button className="button outline" onClick={()=>dialog.current?.close()}>{bn?'বন্ধ করুন':'Close'}</button> <button className="button dark" onClick={()=>window.print()}>{bn?'প্রিন্ট করুন':'Print'}</button>
 <label>{bn?'নাম (ঐচ্ছিক, শুধু এই কপিতে)':'Name (optional, on this copy only)'}<input maxLength={60} value={name} onChange={e=>setName(e.target.value.replace(/[^\p{L}\p{M} .’-]/gu,''))}/></label>{task&&<label>{bn?'আসল খরচের এলাকা':'Reality Check area'}<select value={area} onChange={e=>{update('');setArea(e.target.value)}}><option value="">—</option><option value="savar">{bn?'সাভার':'Savar'}</option><option value="dhaka-city">{bn?'ঢাকা শহর':'Dhaka city'}</option></select></label>}</div>
 {sheet}</dialog>{url&&createPortal(<div className="prep-paper">{sheet}</div>,document.body)}</>
}
