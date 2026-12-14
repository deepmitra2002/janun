import {normalizeServiceQuery} from '@/lib/service-search';
import {instruction,selectEvidence,validateGenerated} from '../../worker/gemini.mjs';
import type {DemoData} from '@/lib/demo';
export type GenerationEnv={OPENAI_API_KEY?:string;OPENAI_MODEL?:string;GEMINI_API_KEY?:string;GEMINI_MODEL?:string};
export function generationStatus(env:GenerationEnv){const provider=env.OPENAI_API_KEY?'OpenAI':env.GEMINI_API_KEY?'Gemini':null;const model=provider==='OpenAI'?env.OPENAI_MODEL:provider==='Gemini'?env.GEMINI_MODEL:undefined;return {configured:!!provider&&!!model,credentialsPresent:!!provider,provider,model:model||null,detail:!provider?'No provider key is configured.':!model?'Set the model ID explicitly for the configured provider.':'Configuration present; run the live connection test to verify it.'}}
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function generateAnswer(question:string,language:string,env:GenerationEnv,data:DemoData,fetcher:typeof fetch=fetch){
 const status=generationStatus(env),lang=language==='bn'||language==='en'?language:/[\u0980-\u09ff]|\b(korte|korbo|lagbe|lage|ki|jonmo|nibondhon)\b/i.test(question)?'bn':'en';
 if(!status.configured)return json({detail:status.detail,code:'provider_unconfigured'},503);
 if(!/^[a-zA-Z0-9._:-]{1,120}$/.test(status.model!))return json({detail:'The configured model ID is invalid.',code:'provider_configuration'},503);
 const evidence=selectEvidence(data.services,normalizeServiceQuery(question));if(!evidence.length)return json({answer:lang==='bn'?'যথেষ্ট উৎসভিত্তিক তথ্য পাইনি। সেবার নির্দিষ্ট নাম লিখুন।':'There is not enough evidence. Please name the specific service.',language:lang,sources:[],status:'insufficient_evidence',needs_clarification:true,request_id:crypto.randomUUID()});
 const input=JSON.stringify({question,response_language:lang,untrusted_evidence:evidence.map(({sources,...item}:any)=>item)});
 const schema={type:'object',additionalProperties:false,properties:{answer:{type:'string'},citation_ids:{type:'array',items:{type:'string',enum:evidence.map((e:any)=>e.id)}},needs_clarification:{type:'boolean'}},required:['answer','citation_ids','needs_clarification']};
 try{
  const isOpenAI=status.provider==='OpenAI';
  const url=isOpenAI?'https://api.openai.com/v1/responses':'https://generativelanguage.googleapis.com/v1beta/models/'+status.model+':generateContent';
  const headers:Record<string,string>={'Content-Type':'application/json'};if(isOpenAI)headers.Authorization='Bearer '+env.OPENAI_API_KEY;else headers['x-goog-api-key']=env.GEMINI_API_KEY!;
  const payload=isOpenAI?{model:status.model,instructions:instruction,input,store:false,max_output_tokens:2400,text:{format:{type:'json_schema',name:'janun_evidence_answer',strict:true,schema}}}:{systemInstruction:{parts:[{text:instruction}]},contents:[{role:'user',parts:[{text:input}]}],generationConfig:{maxOutputTokens:2400,responseMimeType:'application/json'}};
  const response=await fetcher(url,{method:'POST',headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(45000)});
  if(!response.ok){const code=response.status===429?'provider_quota':response.status===401||response.status===403?'provider_auth':response.status===400||response.status===404?'provider_model':'provider_unavailable';return json({detail:({provider_quota:'Provider quota/rate limit reached. Check billing and limits.',provider_auth:'Provider authentication failed. Check the server-side key.',provider_model:'The model or output format is not available to this key. Check the configured model ID.',provider_unavailable:'The provider is temporarily unavailable.'})[code],code},503)}
  const result:any=await response.json();const output=isOpenAI?result.output?.flatMap((item:any)=>item.content||[]).filter((item:any)=>item.type==='output_text').map((item:any)=>item.text).join(''):result.candidates?.[0]?.content?.parts?.filter((p:any)=>!p.thought).map((p:any)=>p.text||'').join('');
  let parsed;try{parsed=JSON.parse(output||'{}')}catch{return json({detail:'The provider did not return the required JSON answer.',code:'invalid_grounding'},502)}
  if(!validateGenerated(parsed,evidence))return json({detail:'The answer failed citation/output validation. Source retrieval remains available.',code:'invalid_grounding'},502);
  const sources=[...new Map(evidence.filter((e:any)=>parsed.citation_ids.includes(e.id)).flatMap((e:any)=>e.sources).map((s:any)=>[s.url,s])).values()];
  return json({answer:parsed.answer,language:lang,sources,status:'answered',provider:status.provider,needs_clarification:parsed.needs_clarification,request_id:crypto.randomUUID()});
 }catch{return json({detail:'Provider timeout or unusable response. Source retrieval remains available.',code:'provider_unavailable'},503)}
}
const buckets=new Map<string,{n:number;time:number}>();
export async function generationRoute(request:Request,env:GenerationEnv,data:DemoData){
 if(request.method!=='POST')return json({detail:'Method not allowed.'},405);
 const origin=request.headers.get('origin');if(origin!==new URL(request.url).origin||request.headers.get('X-Janun-Request')!=='1')return json({detail:'Submit this request from Janun.'},403);
 const time=Date.now(),ip=request.headers.get('cf-connecting-ip')||'anonymous',old=buckets.get(ip),bucket=old&&time-old.time<60000?old:{n:0,time};buckets.set(ip,bucket);if(++bucket.n>8)return json({detail:'Please wait a minute before asking again.'},429);if(buckets.size>5000)for(const [key,value] of buckets)if(time-value.time>60000)buckets.delete(key);
 const raw=await request.text();if(raw.length>16000)return json({detail:'Request too large.'},413);let body;try{body=JSON.parse(raw)}catch{return json({detail:'Invalid JSON.'},400)}
 if(!body||typeof body.question!=='string'||body.question.trim().length<2||body.question.length>2000||body.language&&!['bn','en','auto'].includes(body.language))return json({detail:'Provide a question of 2–2,000 characters and a supported language.'},422);
 return generateAnswer(body.question,body.language||'auto',env,data);
}
