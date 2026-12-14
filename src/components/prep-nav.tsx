import Link from '@/components/native-link';
export function PrepNav({path,bn}:{path:string;bn:boolean}){
 const tabs=[['/readiness','Checklist','চেকলিস্ট','/prepare','/documents'],['/saved','Saved','সংরক্ষিত','/workspace'],['/journeys','Plan','পরিকল্পনা','/case'],['/recover','Application help','আবেদনের সমস্যা']];
 const current=tabs.find(v=>v.includes(path));
 if(!current)return null;
 return <div className="wrap prep-nav"><strong>{bn?'আমার প্রস্তুতি':'My preparation'}</strong><nav>{tabs.map(v=><Link key={v[0]} href={v[0]} aria-current={v===current?'page':undefined}>{v[bn?2:1]}</Link>)}</nav>
 <nav>{current.slice(3).map(href=><Link key={href} href={href}>{({'/prepare':['Step by step','ধাপে ধাপে প্রস্তুতি'],'/documents':['Compare documents','নথি মেলান'],'/workspace':['My saved preparations','সংরক্ষিত প্রস্তুতি'],'/case':['Combine plans','একাধিক সেবার পরিকল্পনা']} as Record<string,string[]>)[href][+bn]} →</Link>)}</nav></div>
}
