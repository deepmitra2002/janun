'use client';
import {useContext} from 'react';
import Link from './native-link';
import {DemoMode} from './report-demos';
import {rcName,tagline,special,samplePath,rcPath} from '@/lib/special';
import {useVisits} from './report-store';import {median} from '@/lib/report-examples';
import {ChartNoAxesColumn} from 'lucide-react';

export function RealityFeature({bn}:{bn:boolean}){
 const demo=useContext(DemoMode);
 return <section className="rc-feature rc-small"><span className="rc-pill"><ChartNoAxesColumn size={17}/>{special(bn)}</span>
 <h2><Link href={demo?samplePath:'/experience'}>{rcName(bn)} ↗</Link></h2><p>{tagline(bn)}</p></section>
}
const scenarios=[
 ['পাসপোর্ট · ঢাকা','Passport Dhaka','passport','dhaka-city'],
 ['পাসপোর্ট · সাভার','Passport Savar','passport','savar'],
 ['জন্ম · সাভার','Birth Savar','birth','savar'],
 ['জন্ম · ঢাকা','Birth Dhaka','birth','dhaka-city'],
 ['এনআইডি · ঢাকা','NID Dhaka','correction','dhaka-city'],
 ['নামজারি · সাভার','Mutation Savar','e-mutation-application','savar'],
 ['বয়স্ক ভাতা · ঢাকা','Old age Dhaka','team-deep-hsf-001','dhaka-city'],
 ['ফর্মের নমুনা','Report form preview','passport','dhaka-city','preview'],
 ['জানুন কার্ড · প্রিন্ট ও শেয়ার','Janun Card print/share','passport','dhaka-city','card']
];
export function ScenarioGuide({bn,run}:{bn:boolean,run:(x:string[])=>void}){
 return <section className="rc-feature rc-small"><span className="rc-pill">{special(bn)}</span><h3>{rcName(bn)}</h3><p>{tagline(bn)}</p>
 <p>{bn?'রহিম পাসপোর্ট করতে চান।\nসরকারি ফি জানেন, মোট খরচ জানেন না।\nঢাকার কাল্পনিক নমুনা দেখে প্রস্তুতি নেন।':'Rahim needs a passport.\nHe knows the fee but wonders about total costs.\nHe checks fictional Dhaka examples to prepare.'}</p>
 <div className="rc-scenarios">{scenarios.map(([b,e,s,a,x])=><button key={e} onClick={()=>run([b,e,rcPath(s,a,x)])}>{bn?b:e}</button>)}</div>
 <small>{bn?'৬ ধরনের কাজ × ৩ এলাকা · ৩০ সেকেন্ডে অভিজ্ঞতা জানান বা কিউআরসহ জানুন কার্ড নিন।':'6 tasks × 3 areas · Report in 30 seconds or share a Janun Card with QR.'}</small></section>
}

export function MiniComparison({bn,task}:{bn:boolean,task:string}){
 const demo=useContext(DemoMode);
 const place=task==='birth'||task==='e-mutation-application'?'savar':'dhaka-city';
 const rows=useVisits(task,place).current;
 const t=(b:string,e:string)=>bn?b:e,n=(v:number)=>v.toLocaleString(bn?'bn-BD':'en-GB');
 return <span>{demo&&rows.length>0?<>{place==='savar'?t('সাভার','Savar'):t('ঢাকা শহর','Dhaka city')} · {t('ডেমো অভিজ্ঞতা','Demo experiences')} {n(rows.length)} · {t('মধ্যক','Median')} ৳{n(median('amount',rows))} · {n(median('days',rows))} {t('দিন','days')}</>:t('এলাকা বেছে ফি, মোট খরচ ও সময় তুলনা করুন। অন্তত ৫টি অনুমোদিত প্রতিবেদন প্রয়োজন।','Compare the fee, cost and wait by area. Five approved reports required.')}</span>
}
