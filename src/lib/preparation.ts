import type {DemoService} from './demo';
import {safeLink} from './citizen';

export type PreparationTask = {id:string; text:string; slug:string; kind:'document'|'step'|'confirm'};
export type PreparationPlan = {version:1; goal:string; area:string; services:DemoService[]; checked:Record<string,boolean>; savedAt:string};
export const preparationKey = 'janun-preparation-v1';

export function preparationTasks(services:DemoService[]):PreparationTask[] {
 return services.flatMap(service => [
  ...(service.documents || []).map((text,index) => ({id:`${service.slug}:document:${index}`,text,slug:service.slug,kind:'document' as const})),
  ...(service.steps || []).map((text,index) => ({id:`${service.slug}:step:${index}`,text,slug:service.slug,kind:'step' as const})),
  {id:`${service.slug}:confirm`,text:'Confirm the current requirements, local coverage, fees and application window with the responsible authority.',slug:service.slug,kind:'confirm' as const},
 ]);
}
export function readPreparation(value:string|null):PreparationPlan|null {
 try {
  const data = JSON.parse(value || 'null');
  if(data?.version!==1 || typeof data.goal!=='string' || !Array.isArray(data.services) || data.services.length>10) return null;
  if(!data.services.every((s:DemoService)=>s && typeof s.slug==='string' && typeof s.name_en==='string' && Array.isArray(s.documents) && Array.isArray(s.steps))) return null;
  return {...data,area:typeof data.area==='string'?data.area:'',checked:data.checked && typeof data.checked==='object'?data.checked:{}};
 } catch {return null;}
}
const escape = (value:string) => String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
export function preparationPack(plan:PreparationPlan,bn:boolean):string {
 const tasks=preparationTasks(plan.services);
 const services=plan.services.map(service=>{
  const sources=[...new Set([service.official_url,...(service.sources||[]).map(s=>s.url)].filter(url=>safeLink(url)))];
  return `<section><h2>${escape(bn?service.name_bn:service.name_en)}</h2><p>${escape(service.scope||'Coverage needs confirmation')}</p><p>${escape(service.verification_status||'Review pending')}</p><ul>${tasks.filter(t=>t.slug===service.slug).map(task=>`<li>${plan.checked[task.id]?'☑':'☐'} ${escape(task.kind==='confirm' && bn?'বর্তমান শর্ত, এলাকা, ফি ও আবেদনের সময় কর্তৃপক্ষের সঙ্গে নিশ্চিত করুন।':task.text)}</li>`).join('')}</ul><p>${escape((service.notes||[]).join('\n'))}</p><h3>${bn?'উৎস':'Sources'}</h3><ul>${sources.map(url=>`<li><a href="${escape(url)}">${escape(url)}</a></li>`).join('') || '<li>Source link unavailable</li>'}</ul></section>`;
 }).join('');
 return `<!doctype html><html lang="${bn?'bn':'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Janun preparation pack</title><style>body{font:17px/1.7 Arial,sans-serif;max-width:850px;margin:40px auto;padding:24px;color:#163e33}section{border-top:1px solid #ccc;padding-top:20px;break-inside:avoid}a{overflow-wrap:anywhere}.notice{background:#f1f5ee;padding:20px}button{padding:12px;font:inherit}@media print{button{display:none}body{margin:0}}</style><h1>জানুন · Janun</h1><h2>${escape(plan.goal)}</h2><p>${escape(plan.area)} · ${escape(plan.savedAt)}</p><p class="notice">${bn?'আপনার প্রস্তুতির সংরক্ষিত কপি। সংগৃহীত তথ্যের পর্যালোচনার অবস্থা প্রতিটি সেবায় দেখুন। চূড়ান্ত শর্ত কর্তৃপক্ষের সঙ্গে নিশ্চিত করুন।':'Saved preparation checklist. Review status is shown for each service. Confirm final requirements with the authority.'}</p><button onclick="window.print()">Print / Save PDF</button>${services}</html>`;
}
export function normalizeDocumentField(value:string):string {
 return value.normalize('NFKC').replace(/[০-৯]/g,digit=>String(digit.charCodeAt(0)-0x09e6)).trim().toLocaleLowerCase().replace(/\s+/g,' ');
}
export function compareDocumentField(first:string,second:string):'missing'|'matches'|'differs' {
 const a=normalizeDocumentField(first),b=normalizeDocumentField(second);
 return !a||!b?'missing':a===b?'matches':'differs';
}
