import {bangla} from "./citizen-text";
import type {Source} from './api';
export function groupSources(sources:Source[]){
 const domains=new Map<string,Map<string,Source>>();
 for(const source of sources){
  let url:URL;
  try{url=new URL(source.url)}catch{continue}
  if(!/^https?:$/.test(url.protocol))continue;
  const domain=url.hostname.replace(/^www\./,'');
  for(const key of [...url.searchParams.keys()])if(/^(utm_|fbclid|gclid)/i.test(key))url.searchParams.delete(key);
  url.searchParams.sort();
  const key=url.pathname.replace(/\/+$/,'')+url.search;
  const links=domains.get(domain)??new Map<string,Source>();
  const old=links.get(key);
  if(!old||(source.checked_at||source.verified_at||'')>(old.checked_at||old.verified_at||''))links.set(key,source);
  domains.set(domain,links)
 }
 return Array.from(domains,([domain,links])=>({domain,pages:Array.from(links.values()).sort((a,b)=>(b.checked_at||b.verified_at||'').localeCompare(a.checked_at||a.verified_at||''))}));
}
export function sourceLabel(s:Source,bn:boolean,domain:string,index:number){
 if(/প্রি[ -]?পাইলট|pre[ -]?pilot/i.test([s.title,s.title_bn].join(' '))&&/কৃষক|farmer/i.test([s.title,s.title_bn].join(' ')))return bn?'কৃষক কার্ড · নির্বাচিত এলাকার নির্দেশনা':'Farmer card · Selected areas';
 const path=new URL(s.url).pathname;
 if(bn){
  if(path.includes('passport-fees'))return 'ই-পাসপোর্টের সরকারি ফি';
  if(path.includes('citizen-charters'))return 'নাগরিক সনদ';
  if(path.includes('five-step'))return 'আবেদনের পাঁচ ধাপ';
  if(path.includes('authorization/login'))return 'অ্যাকাউন্টে প্রবেশ';
  if(path.includes('static-pages')&&domain==='orgbdr.gov.bd'&&!index)return 'নিবন্ধনের নির্দেশনা';
 }
 const title=bn?s.title_bn||(/[ঀ-৿]/.test(s.title)?s.title:''):s.title;
 if(title&&!/\.docx|403|schema|parser|baseline|illustrative|master list|মূল উৎস\s*\d/i.test(title))return (bn?bangla(title):title)+(index?' · '+(index+1).toLocaleString(bn?'bn-BD':'en'):'');
 return index===0?domain:(bn?'আরও নির্দেশনা '+(index+1).toLocaleString('bn-BD'):'Guidance '+(index+1));
}
export function isOfficial(url:string){
 try{
  const u=new URL(url),h=u.hostname;
  return /^https?:$/.test(u.protocol)&&!u.username&&!u.password&&!/(^|\.)(stage|staging|test|demo|dev)\./.test(h)&&(/(^|\.)(gov\.bd|mygov\.bd|bb\.org\.bd|dwasa\.org\.bd)$/.test(h)||['bpsc.teletalk.com.bd','bpscs.teletalk.com.bd'].includes(h));
 }catch{return false}
}
export const primaryLink=(s:{official_url?:string;sources?:Source[]})=>[s.official_url,...(s.sources||[]).map(x=>x.url)].find(x=>x&&isOfficial(x))||'';
export const nidNotice='https://asset.ecs.gov.bd/media/uploaded_files/notices/2026/07/29199fa6-4ca1-4458-a68e-df9f9820eb52.pdf',nidCalc='https://services.nidw.gov.bd/nid-pub/fees';
export function references(s:import('./api').Detail):Source[]{
 const links=[...s.sources];
 if(s.official_url&&!links.some(x=>x.url===s.official_url))links.push({url:s.official_url,title:s.name_en,title_bn:s.name_bn,id:s.slug,checked_at:s.last_verified_at||undefined});
 if(s.slug==='team-sami-janun-id-002')links.push({id:'nid-fees',url:nidNotice,title:'Election Commission fee notice',title_bn:'নির্বাচন কমিশনের ফি তালিকা · পৃষ্ঠা ২',checked_at:'2026-12-13'},{id:'nid-calc',url:nidCalc,title:'Fee calculator',title_bn:'ফি হিসাব করুন'});
 return links
}
export function uniqueLinks<T extends {url:string}>(rows:readonly T[]){
 const sources=rows.map((r,i)=>({id:String(i),url:r.url,title:''}));
 return groupSources(sources).flatMap(g=>g.pages.map(x=>rows[Number(x.id)]))
}
