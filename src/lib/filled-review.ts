import rows from "./filled-review.json";
import type {DemoService} from "./demo";
import type {FieldReview,ReviewKey} from "./api";

type Row = Omit<FieldReview,"links"> & {
  changes:Partial<Record<ReviewKey,{before:string;text:string;links:string[][]}>>;
};
const reviews:Record<string,Row>=rows;
const scalar = (v:string[]|string|null)=>Array.isArray(v)?v.join(" • "):v||"";

// Only replace the exact value reviewed in the export. Newer edits take priority.
export function applyFilledReview(service:DemoService):DemoService {
 const row=reviews[service.slug];
 if(!row||service.verification_status==="current"||service.fieldReview)return service;
 const {changes,...info}=row;
 const links:FieldReview["links"]={};
 const result={...service,sources:[...service.sources]};
 const known=new Set(result.sources.map(s=>s.url));
 const keywords:string[]=[];
 for(const key of Object.keys(changes) as ReviewKey[]){
   const item=changes[key];
   if(!item||scalar(service[key])!==item.before)continue;
   if(key==="documents"||key==="steps"||key==="eligibility")
     result[key]=item.text.split(" • ");
   else result[key]=item.text;
   keywords.push(item.text);
   links[key]=item.links.map(([title,publisher,url])=>{
     if(!known.has(url)){
       known.add(url);
       result.sources.push({id:"review-"+service.slug+"-"+known.size,title,agency:publisher,url,
          checked_at:info.checked,review_status:"supplied_research",kind:"field-review"});
     }
     return {title,publisher,url};
   });
 }
 if(!keywords.length)return service;
 result.fieldReview={...info,links};
 result.source_count=result.sources.length;
 result.search_text=[service.search_text,info.area,...keywords].join(" ");
 return result;
}
