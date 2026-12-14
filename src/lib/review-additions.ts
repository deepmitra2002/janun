import updates from "./december-sources.json";
import type {DemoService} from "./demo";
const labels = {
  documents: "কাগজপত্র", eligibility: "কারা পাবেন", steps: "করণীয়",
  fees: "খরচ", processing_time: "সময়", deadline: "সময়সীমা"
};
type Field = keyof typeof labels;
type Entry = {url:string; origin:string; values:Partial<Pick<DemoService,Field>>};
const research:Record<string,Entry[]> = updates;

// Public reading layer only. Approved claims, user edits and the original import stay intact.
export function withResearch(service:DemoService):DemoService {
  const entries = research[service.slug];
  if(!entries || service.verification_status==="current") return service;
  const result = {...service, sources:[...service.sources]};
  const notes:string[]=[];
  for(const entry of entries){
    const fields:string[]=[];
    for(const field of Object.keys(entry.values) as Field[]){
      const value=entry.values[field];
      if(!value?.length || (service[field]?.length && String(service[field])!=="যাচাই করা হয়নি")) continue;
      const prior=result[field];
      if(Array.isArray(prior) && Array.isArray(value) && prior!==service[field])
        Object.assign(result,{[field]:[...prior,...value]});
      else Object.assign(result,{[field]:value});
      fields.push(labels[field]);
      notes.push(...[value].flat());
    }
    if(!fields.length) continue;
    const index=result.sources.findIndex(s=>s.url===entry.url);
    const source=index<0?{
      id:'dec26-'+service.slug+'-'+result.sources.length,
      url:entry.url, agency:new URL(entry.url).hostname,
      title:new URL(entry.url).hostname, review_status:'supplied_research',
      checked_at:'2026-12-12'
    }:result.sources[index];
    const annotated={...source,kind:entry.origin==='web'?'dec-web':'dec-record',
      title:source.title+' · '+fields.join(' / ')};
    if(index<0) result.sources.push(annotated);
    else result.sources[index]=annotated;
  }
  if(!notes.length) return service;
  result.search_text=[service.search_text,...notes].join(" ");
  result.source_count=result.sources.length;
  return result;
}
