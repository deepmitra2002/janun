'use client';
import {bangla} from '@/lib/citizen-text';
import {isOfficial,uniqueLinks} from '@/lib/citizen-sources';
import {useCallback,useEffect,useState} from 'react';
import Link from './native-link';
import {useLanguage} from './shell';
import {cardText,findCardGuide} from '@/lib/card-guides';
import {api} from '@/lib/api';
import {type NoticeImpact,type WatchStatus} from '@/lib/notices';
export function NoticeImpacts({impacts,bn}:{impacts:NoticeImpact[];bn:boolean}){return <div>{impacts.map(i=><article className="panel notice-impact" key={i.id}><h3>{cardText(i.heading,bn)}</h3><p><strong>{bn?'আগের নির্দেশনা: ':'Earlier guidance: '}</strong>{cardText(i.before,bn)}</p><p><strong>{bn?'পর্যালোচিত নতুন নির্দেশনা: ':'Reviewed new guidance: '}</strong>{cardText(i.after,bn)}</p><blockquote>{i.quote}</blockquote><p><a href={i.sourceUrl} target="_blank" rel="noopener noreferrer">{bn?'মূল সরকারি নোটিশ':'Original government notice'}</a> · {bn?'নোটিশের তারিখ':'Notice date'}: {i.sourceDate}</p><p>{bn?'পর্যালোচনার ব্যাখ্যা':'Review rationale'}: {i.reviewNote}</p><p>{bn?'জানুনে প্রকাশ':'Published on Janun'}: {bn?bangla(i.publishedAt.slice(0,10)):i.publishedAt.slice(0,10)} · {bn?'প্রভাবিত কাজ':'Affected tasks'}: {i.taskIds.map(id=>{const g=findCardGuide(i.serviceSlug),item=g?.checklist[Number(id.slice(5))];return item?cardText(item.text,bn):id}).join(' · ')}</p><Link href={'/cards/'+i.serviceSlug+'#preparation'}>{bn?'প্রস্তুতি আবার দেখুন':'Review preparation'}</Link></article>)}</div>}
export function NoticeMonitor(){const {bn}=useLanguage(),t=(en:string,b:string)=>bn?b:en;const [sources,setSources]=useState<WatchStatus[]>([]),[impacts,setImpacts]=useState<NoticeImpact[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[ready,setReady]=useState(false);
 const load=useCallback(async(check=false)=>{setBusy(true);setError('');try{const [state,published]=await Promise.all([api<{sources?:WatchStatus[];status?:WatchStatus[]}>(check?'/notices/check':'/notices',{cache:'no-store'}),api<{impacts:NoticeImpact[]}>('/notices/impacts',{cache:'no-store'})]);setSources(state.sources||state.status||[]);setImpacts(published.impacts);setReady(true)}catch(e){setError((e as Error).message)}finally{setBusy(false)}},[]);
 useEffect(()=>{void load()},[load]);

 const date=(d?:string|null)=>d?new Intl.DateTimeFormat(bn?'bn-BD':'en-GB',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Asia/Dhaka'}).format(new Date(d)):t('Not available','তারিখ নেই');
 return <div className="wrap page local-notices"><h1>{t('Government notices','সরকারি নোটিশ')}</h1><p className="page-intro">{t('Check the latest ministry notice before you apply. A change in the list may not affect eligibility.','আবেদনের আগে মন্ত্রণালয়ের সর্বশেষ নোটিশ দেখুন। তালিকা বদলালেও আবেদনের শর্ত একই থাকতে পারে।')}</p>
 <button disabled={busy} className="button dark" onClick={()=>load(true)}>{busy?t('Checking…','দেখা হচ্ছে…'):t('Check for changes','নতুন তথ্য দেখুন')}</button>
 {error&&<p role="alert">{t('Unable to refresh','তথ্য আনা যায়নি')} <button onClick={()=>load()}>{t('Retry','আবার চেষ্টা করুন')}</button></p>}
 <div className="notice-source-grid">{uniqueLinks(sources).map(s=><section className="panel" key={s.id}><h2>{cardText(s.name,bn)}</h2>
 <p>{t('Last successful check','শেষ যাচাই')} · {date(s.lastSuccess)}</p>
 {s.error&&<p>{t('Check the original directly','সরাসরি মূল তালিকা দেখুন')}</p>}
 <a href={s.url} target="_blank" rel="noopener noreferrer">{isOfficial(s.url)?t('Open notice list','সরকারি নোটিশ তালিকা খুলুন'):t('Non-government source','সরকারি উৎস নয়')} ↗</a></section>)}</div>
 <h2>{t('Changes to preparation','প্রস্তুতিতে কী বদলেছে')}</h2>{ready&&!impacts.length&&<p>{t('No changes published here yet. Check the ministry list.','এখানে এখনো কোনো পরিবর্তন প্রকাশ করা হয়নি। সর্বশেষ তথ্যের জন্য মন্ত্রণালয়ের তালিকা দেখুন।')}</p>}<NoticeImpacts impacts={impacts} bn={bn}/></div>
}
