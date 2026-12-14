'use client';
import {useEffect,useState,useRef} from 'react';
import {Download,FileCheck2,Search,CheckCircle2,MapPin,Trash2} from 'lucide-react';
import {useLanguage} from './shell';
import {SourceCards,ErrorBox} from './common';
import {SavedPreparations} from './saved-preparations';
import {api,allServices,type Category} from '@/lib/api';
import {VoiceInput} from './voice';
import {ranked,type DemoData,type DemoService} from '@/lib/demo';
import {downloadFile} from '@/lib/citizen';
import {preparationKey,preparationTasks,readPreparation,preparationPack,type PreparationPlan} from '@/lib/preparation';

export function PreparationWorkspace(){
 const {bn}=useLanguage();
 const t=(en:string,b:string)=>bn?b:en;
 const imported=useRef(false);const [retry,setRetry]=useState(0);
 const [goal,setGoal]=useState(''),[area,setArea]=useState('');
 const [catalogue,setCatalogue]=useState<DemoData|null>(null),[query,setQuery]=useState('');
 const [services,setServices]=useState<DemoService[]>([]),[checked,setChecked]=useState<Record<string,boolean>>({});
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[ready,setReady]=useState(false),[busy,setBusy]=useState('');
 useEffect(()=>{
  try{const saved=readPreparation(localStorage.getItem(preparationKey));if(saved){setGoal(saved.goal);setArea(saved.area);setServices(saved.services);setChecked(saved.checked)}else setGoal(new URLSearchParams(location.search).get('goal')||'')}catch{}
  setReady(true);

 },[]);
 useEffect(()=>{let active=true;setError('');Promise.all([allServices(),api<Category[]>('/categories')]).then(([records,categories])=>{if(active)setCatalogue({services:records as DemoService[],categories,team_records:0})}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[retry]);
 useEffect(()=>{
  if(!ready)return;
  try{localStorage.setItem(preparationKey,JSON.stringify({version:1,goal,area,services,checked,savedAt:new Date().toISOString()}));setNotice('')}catch{setNotice(t('Your browser could not save this plan. Download a copy.','ব্রাউজারে পরিকল্পনা সংরক্ষণ হয়নি। একটি কপি ডাউনলোড করুন।'))}
 },[goal,area,services,checked,ready]);
 async function add(service:DemoService){
  if(busy || services.some(s=>s.slug===service.slug) || services.length>=10)return;
  setBusy(service.slug);setError('');
  try{const detail=await api<DemoService>('/services/'+encodeURIComponent(service.slug));setServices(previous=>previous.some(s=>s.slug===service.slug)?previous:[...previous,{...service,...detail}]);}
  catch(e){setError((e as Error).message)}finally{setBusy('')}
 }
 useEffect(()=>{
  if(!catalogue||imported.current)return;
  imported.current=true;
  const slug=new URLSearchParams(location.search).get('service');
  const service=catalogue.services.find(item=>item.slug===slug);
  if(service)void add(service);
 },[catalogue]);
 const search=query.trim()||goal.trim();
 const found=catalogue?(search?ranked(catalogue,search):catalogue.services).filter(s=>!services.some(selected=>selected.slug===s.slug)).slice(0,8):[];
 const tasks=preparationTasks(services),done=tasks.filter(task=>checked[task.id]).length;
 function exportPack(){const plan:PreparationPlan={version:1,goal:goal||t('My preparation plan','আমার প্রস্তুতি'),area,services,checked,savedAt:new Date().toISOString()};downloadFile('janun-preparation-pack.html',preparationPack(plan,bn));}
 function reset(){setGoal('');setArea('');setServices([]);setChecked({});setQuery('')}
 return <div className="wrap page preparation-page">
  <div className="eyebrow">{t('YOUR SERVICE JOURNEY','আপনার সেবার পরিকল্পনা')}</div>
  <h1>{t('Know what comes next.','পরবর্তী ধাপ জানুন।')}</h1>
  <p className="page-intro">{t('Bring the services you need into one preparation checklist. Your progress is saved on this device.','দরকারি সেবাগুলো নিয়ে প্রস্তুতির তালিকা বানান। অগ্রগতি এই ডিভাইসে সংরক্ষিত থাকবে।')}</p>
  <SavedPreparations/><div id="service-plan" className="preparation-layout"><div>
   <section className="panel"><h2>{t('Start with your situation','আপনার পরিস্থিতি দিয়ে শুরু করুন')}</h2>
    <label htmlFor="journey-goal">{t('What would you like to do?','কী করতে চান?')}</label><textarea id="journey-goal" rows={3} maxLength={1000} value={goal} onChange={e=>setGoal(e.target.value)} placeholder={t('For example, correct my birth registration and prepare for a passport','যেমন, জন্ম নিবন্ধন সংশোধন ও পাসপোর্টের প্রস্তুতি')}/>
    <div className="goal-presets">{[['birth correction passport','জন্ম নিবন্ধন ও পাসপোর্ট'],['study abroad','বিদেশে পড়াশোনা'],['start a business','ব্যবসা শুরু']].map(([en,b])=><button key={en} onClick={()=>{setGoal(bn?b:en);setQuery(en)}}>{t(en,b)}</button>)}</div>
    <details><summary>{t('Use voice input','কণ্ঠে লিখুন')}</summary><VoiceInput bn={bn} onText={setGoal}/></details>
    <label htmlFor="journey-area"><MapPin size={15}/>{t('District or upazila (optional)','জেলা বা উপজেলা (ঐচ্ছিক)')}</label><input id="journey-area" value={area} maxLength={100} onChange={e=>setArea(e.target.value)}/><small>{t('Record your area for your checklist. Confirm each service’s local coverage.','তালিকায় এলাকা রাখুন। প্রতিটি সেবার স্থানীয় আওতা নিশ্চিত করুন।')}</small>
   </section>
   <section className="panel"><h2>{t('Choose relevant services','প্রাসঙ্গিক সেবা বেছে নিন')}</h2><p>{t('Matches use catalogue keywords. Choose the services relevant to you. Their order here is your preparation order.','ক্যাটালগের শব্দ অনুযায়ী মিল দেখায়। আপনার প্রয়োজনীয় সেবা বেছে নিন। এখানে যোগ করার ক্রম আপনার প্রস্তুতির ক্রম।')}</p>
    <label htmlFor="plan-search">{t('Search the service catalogue','সেবার তালিকায় খুঁজুন')}</label><div className="plan-search"><Search size={19}/><input id="plan-search" value={query} maxLength={200} onChange={e=>setQuery(e.target.value)} placeholder={t('Birth, passport, allowance…','জন্ম, পাসপোর্ট, ভাতা…')}/></div>
    {!catalogue&&!error&&<p role="status">{t('Loading services…','সেবা লোড হচ্ছে…')}</p>}
    {catalogue&&!found.length&&<p>{t('Try a specific service name in Bangla or English.','বাংলা বা ইংরেজিতে নির্দিষ্ট সেবার নাম লিখুন।')}</p>}
    <div className="plan-matches">{found.map(service=><article key={service.slug}><div><strong>{bn?service.name_bn:service.name_en}</strong><small>{service.category} · {service.verification_status==='current'?t('Reviewed','পর্যালোচিত'):t('Review status in guide','গাইডে পর্যালোচনার অবস্থা দেখুন')}</small></div><button className="button outline small" disabled={!!busy||services.length>=10} onClick={()=>add(service)}>{busy===service.slug?t('Loading…','লোড হচ্ছে…'):t('Add','যোগ করুন')}</button></article>)}</div>
   </section>
  </div><aside className="preparation-summary panel"><FileCheck2 size={30}/><h2>{t('Your preparation pack','আপনার প্রস্তুতির প্যাক')}</h2><p>{services.length.toLocaleString(bn?"bn-BD":"en")}{t(' services selected','টি সেবা বাছাই করা হয়েছে')}</p><strong>{done} / {tasks.length} {t('tasks checked','টি কাজে টিক দেওয়া হয়েছে')}</strong><progress max={Math.max(1,tasks.length)} value={done}/><p>{t('Progress records your checklist actions. Each authority confirms the application requirements.','অগ্রগতিতে আপনার টিক দেওয়া কাজ দেখা যায়। আবেদনের শর্ত সংশ্লিষ্ট কর্তৃপক্ষ নিশ্চিত করে।')}</p><button className="button dark" disabled={!services.length} onClick={exportPack}><Download size={17}/>{t('Download preparation pack','প্রস্তুতির প্যাক ডাউনলোড')}</button><small>{t('Open the downloaded file and choose Print / Save PDF.','ডাউনলোড করা ফাইল খুলে Print / Save PDF বেছে নিন।')}</small><a className="button outline" href="/documents">{t('Compare document details','নথির তথ্য তুলনা করুন')}</a><button className="text-link" onClick={reset}>{t('Clear this plan','এই পরিকল্পনা মুছুন')}</button><small>{t('Saved only in this browser. Shared devices can access saved progress.','শুধু এই ব্রাউজারে সংরক্ষিত। একই ডিভাইসের অন্য ব্যবহারকারী এটি দেখতে পারেন।')}</small></aside></div>
  {error&&<ErrorBox message={error} retry={()=>setRetry(n=>n+1)}/>}<p role="status">{notice}</p>
  {services.map(service=><section className="panel selected-service" key={service.slug}><div className="section-heading"><div><span className="eyebrow">{service.category}</span><h2>{bn?service.name_bn:service.name_en}</h2></div><button className="icon-btn" aria-label={t('Remove '+service.name_en,service.name_bn+' মুছুন')} onClick={()=>{setServices(old=>old.filter(s=>s.slug!==service.slug));setChecked(old=>Object.fromEntries(Object.entries(old).filter(([key])=>!key.startsWith(service.slug+':'))))}}><Trash2 size={19}/></button></div>
   <p className="notice">{service.verification_status==='current'?t('Reviewed source guidance. Check its dates and scope.','পর্যালোচিত উৎসের নির্দেশনা। তারিখ ও আওতা দেখুন।'):t('Collected guidance with review pending. Confirm requirements before acting.','ইস্যুকারী দপ্তরে মিলিয়ে নিন। কাজ শুরুর আগে শর্ত নিশ্চিত করুন।')}</p>
   {!(service.documents?.length||service.steps?.length)&&<p>{t('A complete document and step list is unavailable for this record.','এই রেকর্ডে সম্পূর্ণ নথি ও ধাপের তালিকা নেই।')}</p>}
   {tasks.filter(task=>task.slug===service.slug).map(task=><label className="check-row" key={task.id}><input type="checkbox" checked={!!checked[task.id]} onChange={e=>setChecked(old=>({...old,[task.id]:e.target.checked}))}/><span>{task.kind==='confirm'?t(task.text,'বর্তমান শর্ত, এলাকা, ফি ও আবেদনের সময় কর্তৃপক্ষের সঙ্গে নিশ্চিত করুন।'):task.text}</span></label>)}
   <SourceCards sources={service.sources||[]}/><div className="guide-actions"><a href={'/services/'+service.slug} className="button outline">{t('Read full guide and evidence','পুরো গাইড ও উৎস দেখুন')}</a></div>
  </section>)}
  {!services.length&&<div className="planner-explainer"><CheckCircle2 size={30}/><h3>{t('A plan you can return to.','পরে ফিরে আসার মতো পরিকল্পনা।')}</h3><p>{t('Add a service, mark what is ready and download your preparation pack.','সেবা যোগ করুন, প্রস্তুত কাজে টিক দিন এবং প্রস্তুতির প্যাক ডাউনলোড করুন।')}</p></div>}
 </div>;
}
