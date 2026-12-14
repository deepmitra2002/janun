'use client';
const navigationTime=()=>performance.now();
import {ScenarioGuide} from './reality-feature';
import {useVisits,saveDemo} from './report-store';import {median} from '@/lib/report-examples';
import {samplePath,rcName,tagline,special} from '@/lib/special';
import {diuId} from '@/lib/diu';
import {useState,useEffect,useRef,type ReactNode} from 'react';
import {ArrowUpRight,BookOpen,Braces,ChevronRight,FileCheck2,Landmark,IdCard,Leaf,ShoppingBasket,Sun,Moon,RotateCcw,Play,Monitor,Languages,X,UsersRound,Check} from 'lucide-react';
import {DisplayOptions,type useDisplay} from './display-options';
import {api,serviceIndex,type Detail,type Category} from '@/lib/api';
import {core,steps,features,birthQuery,falseClaim,demoAnswers,demoKey,guide,birthId} from '@/lib/demo-story';
import {passportId} from '@/lib/passport-fee';
import {proofDocuments} from '@/lib/proof';
import {cardGuides,cardText,CARD_RELEASE} from '@/lib/card-guides';
import {localProgrammes} from '@/lib/local-help';
import {displayDate} from './common';
import {facts} from '@/lib/quick-facts';
import {primaryLink} from '@/lib/citizen-sources';

type Props={bn:boolean;change:(v:boolean)=>void;path:string;display:ReturnType<typeof useDisplay>;children:ReactNode};
type Counts={total:number;government:number;pdfs:number};
type Search={total:number;items:Detail[]};
const icons=[BookOpen,UsersRound,FileCheck2,IdCard,Leaf,ShoppingBasket];
const tabs=[['সিদ্ধান্ত','Decision'],['প্রমাণ','Evidence'],['প্রভাব','Impact'],['সিস্টেম','System']];
export function DemoLayer({bn,change,display,path,children}:Props){
 const t=(b:string,e:string)=>bn?b:e,n=(v:number|undefined)=>v==null?t('অনির্ধারিত','Not measured'):v.toLocaleString(bn?'bn-BD':'en-GB'),i=bn?0:1;
 const {compact,theme,view}=display;
 const [resetNotice,notice]=useState(false);
 const [cell,setCell]=useState<{title:string,location:string,service:string,area:string,n?:number,count:number}>(),[feature,setFeature]=useState<string[]>([]);
 const confirmation=t('ডেমো আবার শুরু হয়েছে - আসল তথ্য অপরিবর্তিত','Demo reset - real data unchanged');
 const [sheet,show]=useState(''),[tab,setTab]=useState(0),[action,setAction]=useState(-1),[picked,pick]=useState(-1),[status,mark]=useState(''),[url,setUrl]=useState(''),[version,bump]=useState(0),[route,routeTo]=useState(path),[elapsed,time]=useState<number>(),[busy,loading]=useState(false),[progress,answers]=useState<string[]>([]);
 const [counts,count]=useState<Counts>(),[catalog,total]=useState<number>(coverage.guides),[ready,setReady]=useState<number>(coverage.preparation),[results,find]=useState<Search>(),[real,reports]=useState<number>(),[categories,group]=useState<Category[]>(categoryCounts),[fault,fail]=useState(false),[refresh,retry]=useState(0),[doc,detail]=useState<Detail>();
 const frame=useRef<HTMLIFrameElement>(null),dialog=useRef<HTMLDialogElement>(null),timer=useRef<number>(0);
 const {answer,falseFee,archive}=demoAnswers(bn),source=answer?.sources[0],selected=core[picked],card=cardGuides.find(g=>'/cards/'+g.slug===selected?.[2]);
 const session=t('এই সেশন','This session'),wait=t('তথ্য আসছে','Loading'),missing=t('তথ্য পাওয়া যায়নি','Unavailable');
 const sample=results?.items[0],fee=answer?.answer.split('\n')[0],date=displayDate(source?.checked_at,bn);
 const canonical=useVisits('birth','savar').current,activeRows=useVisits(cell?.service||'',cell?.area||'').current;
 const sampleSummary=(rows:typeof canonical)=>t('ডেমো অভিজ্ঞতা ','Demo experiences ')+n(rows.length)+t(' · মধ্যক ৳',' · median ৳')+n(median('amount',rows))+' · '+n(median('days',rows))+t(' দিন',' days');
 const countLabel=real==null?(fault?missing:wait):t('আসল n=','Real n=')+n(real)+' · '+(real<5?t('পর্যাপ্ত তথ্য নেই','Insufficient data'):t('নাগরিক প্রতিবেদন','Citizen reports'));
 const badges=[results?n(results.total)+t('টি ফল',results.total===1?' result':' results')+(sample?.slug===birthId?t(' · জন্ম সংশোধন',' · Birth correction'):''):fault?missing:wait,
 fee+' · '+n(answer?.sources.length)+t('টি উৎস',' source')+' · '+date,
 ready?t('উত্তর অনুযায়ী প্রস্তুতির অগ্রগতি','Progress follows answers'):fault?missing:wait,
 n(cardGuides.length)+t('টি আলাদা কর্মসূচি, অনুমোদন নিশ্চিত নয়',' separate programmes, no guaranteed approval'),
 archive?t('মূল পিডিএফ ও উৎসের ধরন','Original PDF and source types'):missing,countLabel+' · '+sampleSummary(canonical),
 falseFee.status==='conflict'?t('সরকারি উৎসের সঙ্গে অমিল','Contradicted by official guidance'):missing];
 function target(href:string){const u=new URL(href,location.origin);u.searchParams.set('frame','1');return u.pathname+u.search+u.hash}
 useEffect(()=>{
  setUrl(target(location.href));
  try{const prior=sessionStorage.getItem(demoKey);sessionStorage.removeItem(demoKey);if(prior&&compact){const [a,p,x]=JSON.parse(prior);if(x)setFeature(x);if(a===5)setTab(2);if(steps[a]||a===7)setAction(a);if(core[p])pick(p)}}catch{}
  if(sessionStorage.getItem('jr-reset')){sessionStorage.removeItem('jr-reset');notice(true)}
  function receive(e:MessageEvent){if(e.origin===location.origin&&(e.source===frame.current?.contentWindow||compact&&e.source===window)&&e.data?.type==='janun-cell')setCell(e.data);if(e.origin===location.origin&&(e.source===frame.current?.contentWindow||compact&&e.source===window)&&e.data?.type==='janun-progress'&&Array.isArray(e.data.entries))answers(e.data.entries)}
  window.addEventListener('message',receive);
  const links:HTMLLinkElement[]=[];
  if(document.documentElement.dataset.lite!=='on')for(const step of steps){
   const link=document.createElement('link');link.rel='prefetch';link.href=compact?step[4]:target(step[4]);document.head.appendChild(link);links.push(link)
  }
  return()=>{links.forEach(l=>l.remove());window.removeEventListener('message',receive)}
 },[path,compact]);
 useEffect(()=>{
  let live=true;fail(false);
  const error=()=>{if(live)fail(true)};
  api<Counts>('/source-library?summary=1').then(r=>{if(live)count(r&&r.total>0&&r.government>0&&r.pdfs>0&&r.government<=r.total&&r.pdfs<=r.total&&[r.total,r.government,r.pdfs].every(Number.isFinite)?r:undefined)}).catch(error);
  api<Search>('/services?q='+encodeURIComponent(birthQuery)+'&page_size=3').then(r=>live&&find(r)).catch(error);
  serviceIndex().then(r=>live&&setReady(r.length||coverage.preparation)).catch(error);
  api<Category[]>('/categories').then(r=>{if(live&&r.length){group(r);total(r.reduce((s,c)=>s+(c.count||0),0))}}).catch(error);
  fetch('/api/reality?service=birth&area=savar',{cache:'no-store'}).then(r=>r.json() as Promise<{real:{n:number}}>).then((r:{real:{n:number}})=>{if(live)reports(r.real.n)}).catch(error);
  return()=>{live=false}
 },[refresh]);
 useEffect(()=>{let live=true;detail(undefined);if(selected&&!card)api<Detail>('/services/'+[passportId,'',birthId,'team-sami-janun-id-002'][picked]).then(r=>live&&detail(r)).catch(()=>live&&fail(true));return()=>{live=false}},[picked,refresh]);
 useEffect(()=>{const d=dialog.current;if(!d)return;if(sheet&&compact){d.showModal();d.scrollTop=0;return()=>d.close()}},[sheet,compact]);
 function resetDemo(){saveDemo();if(compact)sessionStorage.setItem('jr-reset','1');else notice(true);go('/')}
 function go(href:string,a=-1,p=-1,x:string[]=[]){
  if(href!=='/')notice(false);setFeature(x);setCell(undefined);setAction(a);pick(p);setTab(0);
  show('');mark('');answers([]);time(undefined);
  if(href==='settings'){requestAnimationFrame(()=>{const element=document.querySelector<HTMLButtonElement>('.display-toggle');element?.scrollIntoView({block:'nearest'});element?.click()});return}
  if(href==='tour'){const dest=frame.current?.contentWindow||window;dest.dispatchEvent(new Event('janun-replay-tour'));return}
  try{if(a<0&&p<0&&!x.length)sessionStorage.removeItem(demoKey);else sessionStorage.setItem(demoKey,JSON.stringify([a,p,x]))}catch{}
  setAction(a);pick(p);if(!compact)frame.current?.parentElement?.nextElementSibling?.scrollTo?.({top:0});setTab(a===4?1:a===5?2:0);
  if(compact){location.assign(href);return}
  timer.current=navigationTime();loading(true);setUrl(target(href));bump(x=>x+1);
 }
 function loaded(){
  const win=frame.current?.contentWindow;loading(false);
  if(timer.current){time(Math.round(navigationTime()-timer.current));timer.current=0}
  try{if(win){routeTo(win.location.pathname);if(!/^\/(experience|services\/)/.test(win.location.pathname))setCell(undefined)}}catch{}
 }
 const btn=(label:string,href:string)=><button key={href} onClick={()=>go(href,-1,selected&&href.startsWith(selected[2]+'#')?picked:-1)}>{label}<ArrowUpRight size={15}/></button>;
 const hub=selected&&<div className="jd-box"><b>{selected[i]}</b>
 {card?<><p>{cardText(card.contact,bn)}</p><div className="jd-links">{[['নিয়ম','Rules',''],['প্রস্তুতি','Prepare','#preparation'],['অফিস','Office','#contacts'],['উৎস','Sources','#sources']].map(x=><button key={x[2]} onClick={()=>go(selected[2]+x[2],-1,picked)}>{x[i]}</button>)}</div>
 <p>{t('নিজে মিলিয়ে দেখুন','Check for yourself')} · {cardText(card.checklist[0].text,bn)}</p>
 <div className="jd-links">{[[t('মিলেছে','Matched'),'yes'],[t('মেলেনি','Unmet'),'no'],[t('জানি না','Unknown'),'unknown']].map(([label,id])=><button key={id} aria-pressed={status===id} onClick={()=>mark(id)}>{label}</button>)}</div>
 <p role="status">{status==='yes'?t('এই শর্ত মিলেছে। এটি অনুমোদন নয়।','This item matches. Approval is not guaranteed.'):status==='no'?t('এই ঘাটতি নিয়ে দপ্তরে কথা বলুন।','Ask the office about the unmet item.'):t('দপ্তরে নিশ্চিত না হওয়া পর্যন্ত যোগ্যতা অজানা।','Eligibility is unknown until the office confirms.')}</p></>:<div className="jd-links">{btn(t('কাগজ','Documents'),selected[2]+'#documents')}{picked===0?btn(t('ফি তালিকা','Fees'),selected[2]+'#fees'):btn(picked===2?t('সংশোধনের ধাপ','Correction steps'):t('পরিচয়পত্রের ধাপ','NID steps'),selected[2]+'#demo-steps')}{btn(t('চেকলিস্ট','Checklist'),selected[2]+'#checklist')}{btn(t('আসল খরচ','Reality Check'),selected[2]+'#experience')}</div>}
 </div>;
 const noticeBox=resetNotice?<button className="jr-toast" role="status" onClick={()=>notice(false)}>{confirmation} ×</button>:null;
 const left=<>
 <div className="jd-title"><BookOpen/><h2>{t('ডেমো গাইড','Demo Guide')}</h2><span>{t('৫ মিনিট','5 min')}</span></div>
 <p>{t('সরকারি ফি কত, কী কাগজ লাগবে, কোথায় যাবেন? সঠিক তথ্য না পেলে মানুষ দালাল বা গুজবের ওপর নির্ভর করেন। জানুন উৎসসহ বাংলায় উত্তর দেয়।','Fees, documents and offices can be hard to find. Rumours and middlemen fill the gap. Janun gives sourced answers in Bangla.')}</p>
 <p>{t('বাংলা, ইংরেজি বা বাংলিশে খুঁজুন। ফি ও কাগজ দেখুন, প্রস্তুতি নিন, দাবি যাচাই করুন আর আসল খরচ তুলনা করুন।','Search in Bangla, English or Banglish. Check fees and documents, prepare, verify claims and compare official and reported costs.')}</p>
 <div className="jd-person"><UsersRound/><div><b>{t('নমুনা পরিস্থিতি','Example scenario')}</b><br/>{t('পাসপোর্ট ও জন্মসনদ সংশোধনে সাহায্য চান। কোনো ব্যক্তিগত তথ্য নেই।','He needs a passport and a birth certificate correction. No personal data.')}</div></div>
 <h3>{t('প্রধান ছয় সেবা','Core Six')}</h3>
 <div className="jd-core">{core.map((x,k)=>{const Icon=icons[k];return <button aria-pressed={picked===k} key={x[2]} onClick={()=>go(x[2],-1,k)}><Icon size={21}/>{x[i]}</button>})}</div>
 <p className="jd-small">{t('টিসিবি আর ফ্যামিলি কার্ড আলাদা। ডিলারের জন্য স্থানীয় অফিসে যোগাযোগ করুন।','TCB is separate from Family Card. Ask the local office for a dealer referral.')}</p>
 {hub}
 <ScenarioGuide bn={bn} run={x=>go(x[2],5,-1,x)}/>
 <h3>{t('৫ মিনিটের ডেমো গল্প','5-minute walkthrough')}</h3>
 {steps.map((s,k)=><article key={s[4]} className={'jd-step '+(action===k?'jd-current':'')}><div className="jd-row"><span>{n(k+1)}</span><b>{s[i]}</b><button aria-label={t('চালান','Run')+' '+s[i]} onClick={()=>go(s[4],k)}><Play size={13} fill="currentColor"/>{t('চালান','Run')}</button></div>
 <p>{s[i+2]}{k===6&&t(' নমুনাটি নিজে থেকেই যাচাই হবে।',' This sample is compared automatically.')}</p><small><Check size={14}/>{badges[k]}</small>
 {k===0&&sample&&<p>{facts(sample,bn).shortFee} · {facts(sample,bn).documents.slice(0,1).join(' ')}</p>}
 <div className="jd-links">{k===0&&btn(t('ফি ও কাগজ','Fees and documents'),guide(birthId))}{k===1&&source&&<a href={source.url} target="_blank" rel="noreferrer">{new URL(source.url).hostname}</a>}{k===2&&btn(t('প্রস্তুতির প্যাক','Preparation pack'),'/workspace?service='+passportId)}{k===4&&btn(t('উৎস দেখুন','Browse sources'),'/sources')}{k===5&&btn(t('সাভারের সেবা','Savar coverage'),'/local-help')}{k===6&&falseFee.status==='conflict'&&<button onClick={()=>go('/verify?demo=false',7)}>{t('ভুল দাবি পরীক্ষা','Test a false claim')} ↗</button>}</div></article>)}
 <button className="jd-reset" onClick={resetDemo}><RotateCcw size={16}/>{t('ডেমো আবার শুরু করুন','Reset the demo')}</button>
 <h3>{t('সব সুবিধা','All Features')}</h3>
 <button className="jd-feature rc-pin" onClick={()=>go(samplePath,5,-1,[rcName(true),rcName(false),samplePath])}><span><strong>{special(bn)} · {rcName(bn)}</strong><br/>{tagline(bn)}<br/>{t('১৮টি ডেমো সেট · আসল প্রতিবেদন নয়','18 demo sets · illustrative experiences')}</span><ChevronRight/></button>
 <button className="jd-feature" onClick={()=>go('/services/'+diuId,-1,-1,['ডিআইইউ ভর্তি','DIU admission','/services/'+diuId])}>{t('ডিআইইউ ভর্তি · বেসরকারি বিশ্ববিদ্যালয়','DIU admission · Private university')}<ChevronRight/></button>
 {features.map(g=><details key={g[1]}><summary>{g[i]}</summary>{g[2].map(x=><button className="jd-feature" key={x[2]} onClick={()=>x[2]==='/experience'?go(samplePath,5,-1,[...x]):go(x[2],-1,-1,[...x])}>{x[i]}<ChevronRight size={15}/></button>)}</details>)}
 <details><summary>{t('এখনো নেই','Not yet available')}</summary><p>{t('দেশজুড়ে অফিস খোঁজা, টিসিবি ডিলার তালিকা, অ্যাকাউন্ট বা লগইন, আবেদন জমা, পেমেন্ট, ফর্ম পূরণ, রিমাইন্ডার, পারিবারিক প্রোফাইল, নথির লেখা শনাক্তকরণ ও ভুল ধরা।','Nationwide office finder, TCB dealer list, accounts or login, application submission, payments, form filling, reminders, family profiles, document OCR or error detection.')}</p></details></>;
 const box=(title:string,content:ReactNode)=><div className="jd-box"><b>{title}</b><div>{content}</div></div>;
 const input=action===7?falseClaim:feature[i]||selected?.[i]||(steps[action]?.[i+2]);
 const names=[sample?.[bn?'name_bn':'name_en'],t('নতুন ই-পাসপোর্ট','New e-passport'),t('পাসপোর্টের চেকলিস্ট','Passport checklist'),cardGuides.map(g=>cardText(g.name,bn)).join(' · '),bn&&archive?.title==='Submitting a land service complaint'?'ভূমিসেবার অভিযোগ জমা':archive?.title,t('জন্মসনদ সংশোধন · সাভার','Birth correction · Savar'),t('নতুন ই-পাসপোর্ট','New e-passport')];
 const reason=[t('নির্দিষ্ট বাংলিশ বানানের জন্য প্রথম ফলটি দেখানো হয়।','The exact Banglish alias keeps the top match.'),fee,t('উত্তর অনুযায়ী প্রশ্ন বদলায়। অজানা শর্ত দপ্তরে নিশ্চিত করুন।','Questions depend on answers. Unknown requirements need office confirmation.'),t('ভিন্ন কর্মসূচির সুবিধা এক নয়।','Different programmes have different benefits.'),t('সংরক্ষিত পৃষ্ঠা মূল নথির সঙ্গে মিলিয়ে নিন।','Compare the archived page with the original.'),t('পাঁচটির কম অনুমোদিত প্রতিবেদন হলে মধ্যক দেখানো হয় না। নমুনা বাদ।','No median below five approved reports. Demo rows are excluded.'),falseFee.explanation,falseFee.explanation];
 const refs=selected?(card?card.sources:doc?.sources):action===0?sample?.sources:action===1?answer?.sources:action===4&&archive?[archive]:action===6?falseFee.evidence:action===7?falseFee.evidence:undefined;
 const snapshot=counts??{total:coverage.links,government:coverage.government,pdfs:coverage.pdf};
 const evidenceInfo=<>{box(counts?session:t('সংরক্ষিত তথ্য · ১৪ ডিসেম্বর ২০২৬','Snapshot · 14 December 2026'),t('উৎসের লিংক','Source links')+' · '+n(snapshot.total))}{box(t('সরকারি ডোমেইন','Government domains'),n(snapshot.government)+' · '+t('সহায়ক উৎস','Other sources')+' '+n(snapshot.total-snapshot.government)+' · '+n(snapshot.pdfs)+t('টি পিডিএফ লিংক, সংরক্ষিত ',' PDF links, archived ')+n(coverage.archives))}</>;
 const right=<><div className="jd-title"><Braces/><h2>{t('ভেতরের তথ্য','Under the Hood')}</h2></div>
 <div className="jd-tabs">{tabs.map((x,k)=><button key={k} aria-pressed={tab===k} onClick={()=>setTab(k)}>{x[i]}</button>)}</div>
 <div className="jd-kicker"><span/>{session} · {cell?.area?cell.title+' · '+cell.location:input?feature[i]||selected?.[i]||steps[action]?.[i]||t('ভুল দাবি','False claim'):t('শুরু','Start')}</div>
 {fault&&<button onClick={()=>retry(x=>x+1)}>{t('সর্বশেষ তথ্য দেখুন','Refresh live data')}</button>}
 {tab===0&&<>
 {box(t('শেষ ডেমো ইনপুট','Last demo input'),input||t('গাইডে একটি ধাপ চালান বা সেবা বাছুন। এখানে সেই ইনপুট দেখা যাবে।','Run a guide step or pick a service to see its input here.'))}
 {progress.map((x,k)=><p key={k}>{x}</p>)}
 {box(t('তথ্য খোঁজা','Retrieval'),<>{feature[2]||selected?.[i]||names[action===7?6:action]||t('সেবা মিললে এখানে নাম ও প্রাসঙ্গিক উৎস দেখবেন।','The matched service and relevant references will appear here.')}<div className="jd-links">{Array.from(new Map(refs?.filter(x=>/^https?:/.test(x.url)).map(x=>[new URL(x.url).hostname,x.url])).values()).filter(x=>/^https?:/.test(x)).slice(0,3).map(x=><a href={x} key={x} target="_blank" rel="noreferrer">{new URL(x).hostname} ↗</a>)}</div></>)}
 {box(t('প্রযোজ্য নিয়ম','Rules'),feature.length?t('সরাসরি সুবিধা খোলা হয়েছে। কোনো সিদ্ধান্ত নেওয়া হয়নি।','Direct navigation. No decision made.'):selected?t('সরাসরি সংরক্ষিত নির্দেশিকা। যোগ্যতার সিদ্ধান্ত দপ্তরের।','Direct guide lookup. The office determines eligibility.'):reason[action]||t('ধাপ চালালে ব্যবহৃত নিয়ম দেখা যাবে।','Run a step to inspect its rule.'))}
 {box(t('উত্তরের ভাষা','Wording'),t('এই ডেমোতে সংরক্ষিত তথ্য ও নির্দিষ্ট নিয়ম ব্যবহার করা হয়। ভাষা বদলালেও ফি, তারিখ, উৎস, যোগ্যতা, অফিস ও অনিশ্চয়তা বদলায় না।','These examples use retrieved records and rule-based wording. Fees, dates, sources, eligibility, office and uncertainty must stay intact.'))}
 <div className="jd-links">{btn(t('উৎস খুঁজুন','Browse sources'),'/sources')}{btn(t('প্রমাণ খুলুন','Open proof'),'/proof')}</div>
 </>}
 {tab===1&&<>{evidenceInfo}<p>{t('সরকারি ডোমেইন ও স্বীকৃত পোর্টাল আলাদা। সংবাদ ও অন্যান্য ব্যাখ্যা সহায়ক উৎস। সরকারি ডোমেইন একা কোনো দাবি প্রমাণ করে না।','Government domains and recognized portals are grouped separately from news and explainers. A government domain alone does not prove a claim.')}</p>
 {box(t('শেষ যাচাই','Last checked'),<>{t('পাসপোর্ট','Passport')} · {date}<br/>{t('টিসিবি নির্দেশিকা','TCB guide')} · {displayDate(CARD_RELEASE,bn)}</>)}
 {box(t('সংরক্ষিত পিডিএফ','Archived PDFs'),<>{n(proofDocuments.length)} · {bn&&archive?.title==='Submitting a land service complaint'?'ভূমিসেবার অভিযোগ জমা':archive?.title}<p>{t('পৃষ্ঠা','Pages')} · {n(archive?.pages)}</p><small>SHA-256 · {archive?.sha256}</small></>)}
 <div className="jd-links">{btn(t('প্রমাণ দেখুন','Open proof'),'/proof')}{btn(t('সব উৎস','All sources'),'/sources')}</div></>}
 {tab===2&&<>{cell?<>{!cell.area&&<p>{cell.title} · {cell.location}</p>}
 {box(t('গণনায় আসল প্রতিবেদন','Real reports counted'),!cell.area?t('এলাকা বাছুন','Select area'):cell.n==null?missing:n(cell.n)+(cell.n<5?t(' · পর্যাপ্ত তথ্য নেই',' · Insufficient data'):''))}

 {activeRows.length>0&&<p className="rc-summary-demo">{sampleSummary(activeRows)} · {t('আসল হিসাবের বাইরে','excluded from real impact')}</p>}
</>:<>{box(t('গাইডের উদাহরণ · জন্ম সংশোধন, সাভার','Guide example · Birth correction, Savar'),countLabel)}<p>{reason[5]}</p></>}
 {box(t('সাভারের স্থানীয় সেবা','Savar coverage'),n(localProgrammes.length)+t('টি কর্মসূচি। দেশব্যাপী নয়।',' programmes. No national coverage.'))}
 {box(t('এখনো মাপা হয়নি','Not yet measured'),t('প্রশ্ন ও যাচাইয়ের নির্ভুলতা, অনুসন্ধানের সাফল্য, সাশ্রয়ী সময়, ব্যবহারকারীর সংখ্যা, অফিসে অপেক্ষা, আপটাইম, এলসিপি, ডব্লিউসিএজি নিরীক্ষা ও বাংলা পাঠযোগ্যতা।','Ask and Verify accuracy, search success, time saved, citizens reached, office wait, uptime, LCP, WCAG audit and Bangla readability.'))}</>}
 {tab===3&&<>
 {box(t('বর্তমান প্রদর্শন','Current display'),<>{view==='tablet'?t('ট্যাবলেট','Tablet'):t('মোবাইল','Mobile')} · {theme==='light'?t('লাইট','Light'):theme==='dark'?t('ডার্ক','Dark'):t('সিস্টেম','System')} · {t('বাংলা','English')}<br/>{route}<br/>{busy?wait:elapsed!=null?session+' · '+t('ফ্রেম লোড ','Frame load ')+n(elapsed)+t(' মিলিসেকেন্ড',' ms'):t('সময় মাপা হয়নি','Timing not measured')}</>)}
 {box(t('সব সেবা ও প্রস্তুতি','Catalogue and readiness'),<>{n(catalog)} {t('প্রকাশ্য রেকর্ড','public entries')} · {n(ready)} {t('প্রস্তুতির সেবা','actionable services')}<details><summary>{t('বিভাগভিত্তিক সংখ্যা','Home category totals')}</summary>{categories.map(c=><div key={c.slug}>{bn?c.name_bn:c.name_en} · {n(c.count)}</div>)}</details></>)}
 {evidenceInfo}
 {box(t('গোপনীয়তা','Privacy'),t('অ্যাকাউন্ট লাগে না। ডেমোতে পরিচয় নম্বর, পিন, ওটিপি বা আসল ব্যক্তিগত তথ্য দেবেন না। কণ্ঠে প্রশ্ন করলে ব্রাউজারের সেবা ব্যবহৃত হতে পারে।','No account required. Do not enter personal data, credentials, PINs, OTPs or NID numbers. Voice may use browser speech services.'))}</>}
 </>;
 const controls=<><button className="jd-icon" title={theme==='dark'?t('লাইট','Light'):t('ডার্ক','Dark')} aria-label={theme==='dark'?t('লাইট','Light'):t('ডার্ক','Dark')} onClick={()=>display.setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun/>:<Moon/>}</button><button onClick={()=>change(!bn)}><Languages/>{bn?'EN':'বাংলা'}</button></>;
 const web=<button onClick={()=>{
  const dest=frame.current?.contentWindow?.location.href;
  display.setView('desktop');
  if(dest&&cell){const u=new URL(dest);if(u.origin===location.origin){for(const k of ['frame','demo','action'])u.searchParams.delete(k);if(u.pathname.startsWith('/services/'))u.hash='experience';location.assign(u.href)}}
 }}><Monitor/>{t('স্বাভাবিক ওয়েব ভিউ','Normal web view')}</button>;
 const reset=<button title={t('ডেমো আবার শুরু করুন','Reset the demo')} aria-label={t('ডেমো আবার শুরু করুন','Reset the demo')} onClick={resetDemo}><RotateCcw/></button>;


 if(compact)return <>{noticeBox}<div className="jd-bar"><button onClick={()=>show('left')}><BookOpen/>{t('ডেমো গাইড','Demo Guide')}</button><button onClick={()=>show('right')}><Braces/>{t('ভেতরের তথ্য','Under the Hood')}</button>{controls}</div>
 {children}<dialog className="jd-sheet" ref={dialog} onCancel={()=>show('')} aria-label={sheet==='left'?t('ডেমো গাইড','Demo Guide'):t('ভেতরের তথ্য','Under the Hood')}><div className="jd-toolbar">{web}{reset}<button aria-label={t('বন্ধ করুন','Close')} onClick={()=>show('')}><X/></button></div>{sheet==='left'?left:right}</dialog></>;
 return <div className={'jd-stage jd-'+view}>{noticeBox}<div className="jd-toolbar"><img src="/ui/logos/janun-logo-bn.svg" alt={t('জানুন','Janun')}/><strong>{t('নাগরিক সেবার ডেমো','Citizen service demo')}</strong>{controls}<DisplayOptions bn={bn} {...display}/>{reset}{web}</div>
 <div className="jd-layout"><aside className="jd-side">{left}</aside><div className="jd-device">{url&&<iframe ref={frame} key={version} name="janun-device" src={url} onLoad={loaded} title={t('জানুনের কার্যকর ডিভাইস প্রিভিউ','Interactive Janun device preview')}/>}</div><aside className="jd-side">{right}</aside></div></div>
}

import categoryCounts from '@/lib/category-counts.json';
import {coverage} from './coverage';
