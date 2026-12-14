import {recordSlug,publicSlug} from '@/lib/public-path';
import {redirect} from 'next/navigation';
import {cardGuides,findCardGuide} from '@/lib/card-guides';
import data from '../../../../public/demo-data.json';
import {ServiceDetail} from '@/components/directory';
export default async function Page({params,searchParams}:{searchParams?:Promise<Record<string,string|string[]|undefined>>;params:Promise<{slug:string}>}){const {slug:path}=await params;
 const canonical=publicSlug(path);
 if(canonical!==path){
  const query=await searchParams;
  const report=new URLSearchParams();
  for(const key of ['area','service','demo','action','frame']){
   const value=query?.[key];
   if(typeof value==='string')report.set(key,value);
  }
  redirect('/services/'+canonical+(report.size?'?'+report:''));
 }
 const slug=recordSlug(path);if(findCardGuide(slug))redirect('/cards/'+slug);return <>{slug==='digital-farmer-card-prepilot'&&<aside className="wrap notice"><p>এটি পুরোনো প্রথম ধাপের রেকর্ড। সেপ্টেম্বর ২০২৬-এর গাইডলাইনের উৎসসহ নতুন নির্দেশিকা দেখুন। This is a historical first-phase record. <a href="/cards/krishok-card">কৃষক কার্ডের নতুন গাইড / Current Farmers Card guide</a></p></aside>}<ServiceDetail slug={slug}/></>}

export function generateStaticParams(){return [...data.services.filter(s=>publicSlug(s.slug)!==s.slug).map(s=>({slug:publicSlug(s.slug)})),...cardGuides.map(g=>({slug:g.slug})),...data.services.map(item=>({slug:item.slug})),...Object.keys(data.aliases||{}).map(slug=>({slug}))];}
