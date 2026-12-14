import type {Detail,ReviewKey} from "@/lib/api";
import {safeExternal} from "./common";

const names:Record<ReviewKey,[string,string]>={
 fees:["Fees","খরচ"],processing_time:["Processing time","কত দিন লাগে"],
 documents:["Documents","কাগজপত্র"],steps:["Steps","করণীয়"],
 eligibility:["Eligibility","কারা পাবেন"],deadline:["Dates","সময়সীমা"]
};

export function ResearchNote({service,bn,expanded=false}:{service:Detail;bn:boolean;expanded?:boolean}){
 const info=service.fieldReview;
 if(!info)return null;
 const t=(en:string,bd:string)=>bn?bd:en;
 const variant=info.status==="filled-local-variation"?t("Varies by area","এলাকাভেদে ভিন্ন"):
   info.status==="filled-notice-based"?t("Check the latest notice","সর্বশেষ বিজ্ঞপ্তি দেখুন"):
   info.status==="filled-not-applicable"?t("Some fields do not apply","কিছু শর্ত প্রযোজ্য নয়"):t("Service details","সেবার তথ্য");
 const level=info.confidence==="low"?t("Low","কম"):info.confidence==="medium"?t("Medium","মাঝারি"):t("High","বেশি");
 return <section className="panel" style={{marginBlock:"1rem",overflowWrap:"anywhere",minWidth:0}}>
  <h2>{variant}</h2>
  <p className="research-note">{t("Reviewed 12 December 2026","পর্যালোচনা ১২ ডিসেম্বর ২০২৬")} · {t("Research confidence","তথ্যের নির্ভরযোগ্যতা")} — {level}</p>
  {info.confidence==="low"&&<p className="date-warning">{t("Confirm the details with the office before paying or applying.","আবেদন বা টাকা দেওয়ার আগে সংশ্লিষ্ট অফিসে তথ্য মিলিয়ে নিন।")}</p>}
  {info.area&&<p lang="bn"><strong>{t("Coverage","প্রযোজ্য এলাকা")} — </strong>{info.area}</p>}
  {info.local&&<p lang="bn">{info.local}</p>}
  {info.note&&<p lang="bn"><strong>{t("Review note","যাচাইয়ের নোট")} — </strong>{info.note}</p>}
  <details open={expanded}>
    <summary style={{cursor:"pointer",fontWeight:700,paddingBlock:12}}>{t("Sources by topic","কোন তথ্য কোথা থেকে এসেছে?")}</summary>
    {(Object.keys(info.links) as ReviewKey[]).map(key=><div key={key} style={{marginBlock:12}}>
      <strong>{names[key][bn?1:0]}</strong>
      {info.links[key]?.map(source=>{
       const href=safeExternal(source.url);
       return href?<a key={source.url} className="text-link" style={{display:"block",paddingBlock:10}} target="_blank" rel="noopener noreferrer" href={href}>{source.title} · {source.publisher} ↗</a>:<p key={source.url}>{source.title} · {source.publisher}</p>;
      })}
    </div>)}
  </details>
 </section>
}
