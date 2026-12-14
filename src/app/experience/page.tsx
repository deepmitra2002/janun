'use client';
import {useLanguage} from '@/components/language';
import {Reality} from '@/components/reality';
import {useState} from 'react';
import {cases} from '@/lib/reality';
import {rcName} from '@/lib/special';
import Link from '@/components/native-link';
const choices=[['team-sami-janun-cr-002','Birth correction','জন্ম নিবন্ধন সংশোধন'],['team-nafiew-janun-pass-001','Passport','পাসপোর্ট'],['team-sami-janun-id-002','NID correction','এনআইডি সংশোধন'],['e-mutation-application','Mutation','নামজারি'],['team-deep-hsf-001','Old age allowance','বয়স্ক ভাতা']];
export default function Page(){
 const {bn}=useLanguage(),[index,set]=useState(()=>{const s=typeof window!=='undefined'?new URLSearchParams(location.search).get('service'):null;return Math.max(0,choices.findIndex(([id])=>cases(id).includes(s||'')))}),[slug,en,b]=choices[index];
 return <div className="wrap page"><h1>{rcName(bn)}</h1>
 <p>{bn?'সরকারি ফি ও মানুষের দেওয়া টাকার পার্থক্য দেখুন। নিজের অভিজ্ঞতা জানাতে সেবা ও এলাকা বাছুন। ব্যক্তিগত তথ্য দেবেন না।':'Select a service and area to compare fees or report a visit without personal details.'}</p>
 <label>{bn?'সেবা':'Service'}<select value={index} onChange={e=>{const i=Number(e.target.value),u=new URL(location.href);u.searchParams.set('service',cases(choices[i][0])[0]);u.searchParams.delete('demo');history.replaceState(history.state,'',u);set(i)}}>{choices.map(([id,a,c],i)=><option key={id} value={i}>{bn?c:a}</option>)}</select></label>
 <Link href={'/services/'+slug} className="text-link">{bn?'সেবার নিয়ম ও ফি':'Guide and fees'} →</Link>
 <Reality standalone key={slug} slug={slug} name={bn?b:en}/></div>
}
