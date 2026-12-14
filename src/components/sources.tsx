'use client';
import {university} from '@/lib/diu';
import {useState,useEffect} from 'react';
import {Search,Landmark,FileText,BookOpen,ExternalLink,Clock,Image as ImageIcon} from 'lucide-react';
import {api,type Detail,type Source} from '@/lib/api';
import {useLanguage} from './shell';
import {sourceKind,improveSource,evidenceOverlay,serviceEvidence} from '@/lib/evidence';
import {SourceCards,Loading,ErrorBox,Empty,Breadcrumbs,safeExternal} from './common';
import {PageMasthead,CategoryIcon} from './design';
import {ReferenceLoading} from './reference-loading';
import {sourceLabel} from '@/lib/citizen-sources';
import {bangla} from '@/lib/citizen-text';
type Item=Source&{category?:string};
export function SourcesPage(){
 const {bn}=useLanguage(),t=(en:string,b:string)=>bn?b:en;
 const [sources,setSources]=useState<Item[]|null>(null),[q,setQ]=useState(''),[error,setError]=useState(''),[retry,setRetry]=useState(0),[kind,setKind]=useState('all'),[page,setPage]=useState(1),[selected,setSelected]=useState<Item|null>(null);
 const [total,setTotal]=useState(0),pages=Math.ceil(total/10),rows=sources||[],n=(x:number)=>x.toLocaleString(bn?'bn-BD':'en');
 useEffect(()=>{
  let active=true;
  setSources(null);setError('');
  const timer=setTimeout(()=>{api<{items:Item[];total:number}>('/source-library?'+new URLSearchParams({kind,page:String(page),q})).then(r=>{
   if(active){setSources(r.items);setSelected(r.items[0]||null);setTotal(r.total)}
  }).catch(()=>{if(active)setError(t('Unable to load sources','উৎসের তালিকা খোলা যায়নি'))})},q?180:0);
  return ()=>{active=false;clearTimeout(timer)}
 },[q,kind,page,retry]);
 return <div className="wrap page sources-page"><Breadcrumbs items={[{label:t('Sources','তথ্যের উৎস')}]}/><PageMasthead title={t('Start with the source.','উৎস দেখে সিদ্ধান্ত নিন।')} intro={t('Check the publisher, date and applicable conditions.','আবেদনের আগে প্রকাশক, তারিখ ও প্রযোজ্য শর্ত মিলিয়ে নিন।')}><label className="source-search"><Search size={22}/><input type="search" aria-label={t('Search sources','উৎস খুঁজুন')} value={q} onChange={e=>{setQ(e.target.value);setPage(1)}} placeholder={t('Search by title, authority or subject…','শিরোনাম, কর্তৃপক্ষ বা বিষয় দিয়ে খুঁজুন…')}/></label><div className="source-type-controls" role="group" aria-label={t('Source type','উৎসের ধরন')}>{[['all','All sources','সব উৎস',BookOpen],['government','Government','সরকারি',Landmark],['secondary','Other references','অন্যান্য সহায়ক উৎস',FileText],['attachments','PDF','পিডিএফ',ImageIcon]].map(([id,en,b,I])=>{const Icon=I as typeof BookOpen;return <button key={String(id)} aria-pressed={kind===id} className={kind===id?'selected':''} onClick={()=>{setKind(String(id));setPage(1)}}><Icon size={18}/>{bn?String(b):String(en)}</button>})}</div></PageMasthead><Coverage/>
 {error?<ErrorBox message={error} retry={()=>setRetry(r=>r+1)}/>:sources===null?<ReferenceLoading bn={bn} grid/>:<><p className="results-label" role="status">{n(total)}{t(' source links','টি উৎসের লিংক')}</p><div className="source-library-layout"><div>{rows.length?<div className="library-grid">{rows.map(s=><article key={s.url} className={'library-card '+(selected?.url===s.url?'selected':'')}><span className={'service-symbol symbol-'+s.category}><CategoryIcon category={s.category||'other'} size={32}/></span><div><div className="library-card-top"><span className="tag">{university(s.url)?t('DIU source','ডিআইইউর নিজস্ব উৎস'):sourceKind(s)==='government'?t('Government domain','সরকারি ডোমেইন'):t('Other reference','অন্যান্য সহায়ক উৎস')}</span></div><h2>{sourceLabel(s,bn,new URL(s.url).hostname,0)}</h2><p>{sourceKind(s)==='secondary'&&t('Non-government source · ','সরকারি উৎস নয় · ')}{t('Last checked','শেষ যাচাই')} {stamp(s,bn)}</p><small className="source-host">{new URL(s.url).hostname}</small><div className="library-actions"><button className="text-link" onClick={()=>setSelected(s)}>{t('Source details','উৎসের বিবরণ')} →</button>{safeExternal(s.url)&&<a className="button outline small" href={safeExternal(s.url)!} target="_blank" rel="noopener noreferrer">{t('Original','মূল উৎস')}<ExternalLink size={14}/></a>}</div></div></article>)}</div>:<Empty title={t('No matching sources','মিলে যাওয়া উৎস নেই')} text={t('Try another title or source type.','অন্য শিরোনাম বা উৎসের ধরন দিয়ে খুঁজুন।')}/>}
 {pages>1&&<nav className="pagination" aria-label={t('Source pages','উৎসের পৃষ্ঠা')}><button disabled={page===1} onClick={()=>setPage(p=>p-1)}>{t('Previous','আগের')}</button><span>{n(page)} / {n(pages)}</span><button disabled={page===pages} onClick={()=>setPage(p=>p+1)}>{t('Next','পরের')}</button></nav>}</div><aside className="source-preview panel"><h2><FileText size={22}/>{t('Source details','উৎসের বিবরণ')}</h2>{selected&&<><h3>{sourceLabel(selected,bn,new URL(selected.url).hostname,0)}</h3><p>{new URL(selected.url).hostname}</p><p>{sourceKind(selected)==='secondary'&&t('Non-government source · ','সরকারি উৎস নয় · ')}{t('Last checked','শেষ যাচাই')} {stamp(selected,bn)}</p><p>{t('Original image unavailable.','মূল নথির ছবি এখনো যোগ করা হয়নি')}</p><p className="privacy-note">{t('A domain classification is not a claim-level verification. Check the applicable dates and conditions.','ডোমেইনের ধরন দাবির সত্যতা নিশ্চিত করে না। প্রযোজ্য তারিখ ও শর্ত নিশ্চিত করুন।')}</p></>}</aside></div></>}
 </div>
}

function stamp(s:Item,bn:boolean){const d=(checkedDate(s)||'').slice(0,10);return d?(bn?bangla(d):d):(bn?'তারিখ নেই':'Date unavailable')}

import {checkedDate} from '@/lib/fee-check';

import {Coverage} from './coverage';
