import {guidedTasks,type GuidedAnswers,type EvidenceSource,baseEvidence} from './guided';
import {proofDocuments,meritDocument,proofLink,type DocumentDecision} from './proof';
import {escapeHtml} from './citizen';
export type Goal='passport'|'study'|'merit';
export type Match={id:string;en:string;bn:string;state:'matched'|'action'|'unknown';proof:string;scope:string};
export type CaseTask={id:string;en:string;bn:string;uses:Goal[];depends:string[];refs:string[];link:string};
export const caseKey='janun-case-plan-v1';
export function conditionMatches(goals:Goal[],a:GuidedAnswers):Match[]{
 const rows:Match[]=[];
 if(goals.includes('passport')||goals.includes('study')){
  rows.push({id:'identity',en:'Identity-record preparation',bn:'পরিচয় নথির প্রস্তুতি',state:a.identity==='yes'?'matched':a.identity==='no'?'action':'unknown',proof:'/prepare',scope:'Selected identity fields in the DIP application form; office confirms applicability.'});
  if(a.identity==='yes')rows.push({id:'matching',en:'Name and birth details reviewed',bn:'নাম ও জন্মের তথ্য মিলিয়ে দেখা',state:a.matching==='yes'?'matched':a.matching==='no'?'action':'unknown',proof:'/documents',scope:'Self-reported text consistency; not document authenticity.'});
 }
 if(goals.includes('merit')){
  const group=a.program;const undergraduate=['ug','law','pharmacy'].includes(group);const known=undergraduate||group==='pg';
  const numeric=(v:string|undefined)=>v!==undefined&&v.trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
  const completed=numeric(a.completed),total=numeric(a.total),current=numeric(a.current),previous=numeric(a.previous);
  const needed=undergraduate?30:group==='pg'&&total!==null&&total>0?total/4:null;
  rows.push({id:'credits-completed',en:'Completed-credit condition in the archived policy',bn:'সংরক্ষিত নীতিমালার সম্পন্ন ক্রেডিটের শর্ত',state:known&&completed!==null&&needed!==null?(completed>=needed?'matched':'action'):'unknown',proof:proofLink(meritDocument,1,undergraduate?'30 credits':'1/4th credits'),scope:'BRAC University academic-results merit policy, effective Summer 2024; archive, current applicability pending.'});
  const perSemester=group==='law'?15:group==='pharmacy'?18:group==='ug'?12:group==='pg'?6:null;
  rows.push({id:'semester-load',en:'Current and previous semester credit loads',bn:'বর্তমান ও আগের সেমিস্টারের ক্রেডিট',state:perSemester!==null&&current!==null&&previous!==null?(current>=perSemester&&previous>=perSemester?'matched':'action'):'unknown',proof:proofLink(meritDocument,1,group==='pg'?'6 credits':group==='law'?'15 credits':group==='pharmacy'?'18 credits':'12 credits'),scope:'Selected archived credit-load condition only; general scholarship conditions also apply.'});
  rows.push({id:'course-history',en:'Retake, repeat and previous-semester W/F check',bn:'রিটেক, রিপিট ও আগের সেমিস্টারের W/F দেখা',state:a.history==='clear'?'matched':a.history==='issue'?'action':'unknown',proof:proofLink(meritDocument,1,'retake'),scope:'Selected archived course-history condition; no final eligibility decision.'});
 }
 return rows;
}
export function caseTasks(goals:Goal[],answers:GuidedAnswers):CaseTask[]{
 if(!goals.length)return [];
 const tasks:CaseTask[]=[{id:'details',en:'Review name and birth details once across your selected preparations.',bn:'বেছে নেওয়া প্রস্তুতিগুলোর নাম ও জন্মের তথ্য একবারে মিলিয়ে দেখুন।',uses:goals,depends:[],refs:[],link:'/documents'}];
 const passport=goals.filter(g=>g==='passport'||g==='study');
 if(passport.length)for(const task of guidedTasks({...answers,application:answers.application||'new'}))tasks.push({...task,uses:passport,depends:task.id==='identity'||task.id==='matching'?['details']:['identity'],refs:[task.sourceId],link:task.action||'/prepare'});
 if(goals.includes('study'))tasks.push({id:'academic',en:'Inspect the academic-document guide and confirm the institution-specific preparation.',bn:'শিক্ষাগত নথির গাইড দেখে প্রতিষ্ঠানের প্রযোজ্য প্রস্তুতি নিশ্চিত করুন।',uses:['study'],depends:['details'],refs:['doc:90fb3f845c812faaf66f5164'],link:proofLink('90fb3f845c812faaf66f5164')});
 if(goals.includes('merit'))tasks.push({id:'merit-policy',en:'Inspect the selected merit-policy conditions and confirm the current policy with the university.',bn:'বাছাই করা মেধাবৃত্তির শর্ত দেখে বিশ্ববিদ্যালয়ে বর্তমান নীতিমালা নিশ্চিত করুন।',uses:['merit'],depends:['details'],refs:['doc:'+meritDocument],link:proofLink(meritDocument,1,'general conditions')},{id:'merit-record',en:'Review the credit and course-history details against your own academic record.',bn:'নিজের শিক্ষাগত রেকর্ডে ক্রেডিট ও কোর্সের তথ্য মিলিয়ে দেখুন।',uses:['merit'],depends:['merit-policy'],refs:['doc:'+meritDocument],link:proofLink(meritDocument)});
 tasks.push({id:'visit',en:'Review the open questions and download your preparation pack.',bn:'নিশ্চিত করার প্রশ্নগুলো দেখে প্রস্তুতির প্যাক ডাউনলোড করুন।',uses:goals,depends:tasks.filter(t=>t.id!=='details').map(t=>t.id),refs:[...new Set(tasks.flatMap(t=>t.refs))],link:'#case-questions'});
 return tasks;
}
export type CaseReference={version:string;title:string;note:string};
export function caseReferences(sources:EvidenceSource[],decisions:DocumentDecision[]):Record<string,CaseReference>{
 const result:Record<string,CaseReference>={};for(const source of sources.filter(s=>!s.demo))result[source.id]={version:source.revision,title:source.title,note:source.explanation_en};
 for(const doc of proofDocuments){const related=decisions.filter(d=>d.left===doc.id||d.right===doc.id).sort((a,b)=>a.pair.localeCompare(b.pair));result['doc:'+doc.id]={version:doc.sha256+'|'+related.map(d=>d.pair+':'+d.version).join('|'),title:doc.title,note:related.map(d=>d.note).join(' · ')||'Archived copy; applicability needs review.'}}
 return result;
}
export function caseTaskToken(task:CaseTask,answers:GuidedAnswers,references:Record<string,CaseReference>){const fields=task.id==='visit'?Object.keys(answers):task.id==='details'||task.id==='academic'?['identity','matching']:task.id.startsWith('merit')?['program','completed','total','current','previous','history']:['application','identity','matching','changes','employment'];return JSON.stringify([task.id,Object.fromEntries(fields.filter(field=>answers[field]!==undefined).sort().map(field=>[field,answers[field]])),task.refs.map(ref=>[ref,references[ref]?.version||'unavailable'])])}
export function taskAvailability(tasks:CaseTask[],checked:Record<string,string>,answers:GuidedAnswers,references:Record<string,CaseReference>,changed:string[]){
 const valid=new Set<string>();for(const task of tasks){if(!task.refs.some(ref=>changed.includes(ref))&&task.depends.every(dep=>valid.has(dep))&&checked[task.id]===caseTaskToken(task,answers,references))valid.add(task.id)}
 return tasks.map(task=>({task,done:valid.has(task.id),blocked:task.refs.some(ref=>changed.includes(ref))||task.depends.some(dep=>!valid.has(dep))}));
}
export const recoveryReasons=['missing','mismatch','payment','delay','conflict'] as const;
export type RecoveryReason=typeof recoveryReasons[number];
export function recoveryQuestions(reason:RecoveryReason,bn:boolean):string[]{
 const questions:Record<RecoveryReason,[string,string][]>= {
 missing:[['Which exact document is being requested, and which notice lists it?','কোন নির্দিষ্ট নথিটি চাওয়া হচ্ছে এবং কোন বিজ্ঞপ্তিতে আছে?'],['Does an alternative apply to my applicant category?','আমার আবেদনকারীর ক্ষেত্রে কোনো বিকল্প প্রযোজ্য কি?']],
 mismatch:[['Which field differs and which record is used as the reference?','কোন ঘরে অমিল এবং কোন নথি ভিত্তি হিসেবে ব্যবহার হচ্ছে?'],['Is a correction or an explanation required, and where is the published procedure?','সংশোধন নাকি ব্যাখ্যা দরকার এবং প্রকাশিত পদ্ধতি কোথায়?']],
 payment:[['Can the office confirm the payment reference before I pay again?','আবার অর্থ দেওয়ার আগে অফিস কি পেমেন্ট রেফারেন্স নিশ্চিত করতে পারবে?'],['Which official channel handles this payment issue?','এই পেমেন্ট সমস্যার জন্য কোন সরকারি চ্যানেলে যোগাযোগ করব?']],
 delay:[['Where can I check the status using my existing application reference?','আমার আবেদনের রেফারেন্স দিয়ে কোথায় অবস্থা দেখব?'],['Is any information pending, and what is the published escalation route?','কোনো তথ্য বাকি আছে কি এবং প্রকাশিত অভিযোগের পথ কী?']],
 conflict:[['Do both documents apply to the same authority, period and applicant category?','দুটি নথি কি একই কর্তৃপক্ষ, সময় ও আবেদনকারীর ক্ষেত্রে প্রযোজ্য?'],['Is there an explicit supersession notice or an official clarification?','প্রতিস্থাপনের স্পষ্ট বিজ্ঞপ্তি বা সরকারি ব্যাখ্যা আছে কি?']]
 };return questions[reason].map(pair=>pair[bn?1:0]);
}
export function restoreCase(raw:string|null){try{const d=JSON.parse(raw||'null');if(d?.version!==1||!Array.isArray(d.goals)||!d.answers||typeof d.answers!=='object'||Array.isArray(d.answers))return null;return {goals:d.goals.filter((g:unknown)=>['passport','study','merit'].includes(String(g))) as Goal[],answers:Object.fromEntries(Object.entries(d.answers).filter(([k,v])=>['application','identity','matching','changes','employment','program','completed','total','current','previous','history'].includes(k)&&typeof v==='string'&&v.length<100)) as GuidedAnswers,checked:d.checked&&typeof d.checked==='object'?d.checked:{},baseline:d.baseline&&typeof d.baseline==='object'?d.baseline:{}}}catch{return null}}
export function casePack(goals:Goal[],answers:GuidedAnswers,checked:Record<string,string>,references:Record<string,CaseReference>,changed:string[],bn:boolean,questions:string[],note='',origin='https://janun.invalid'){
 const tasks=caseTasks(goals,answers),states=taskAvailability(tasks,checked,answers,references,changed);const rows=states.map(({task,done,blocked})=>`<li><strong>${done?'☑':'☐'} ${escapeHtml(bn?task.bn:task.en)}</strong><p>${blocked?(bn?'আগের কাজ বা উৎস পর্যালোচনা বাকি':'A prerequisite or source review is pending'):''}</p><p>${task.refs.map(ref=>escapeHtml(references[ref]?.title||ref)).join(' · ')}</p><a href="${escapeHtml(new URL(task.link,origin).href)}">${bn?'প্রস্তুতির লিংক':'Preparation link'}</a></li>`).join('');
 const matches=conditionMatches(goals,answers).map(match=>`<li>${escapeHtml(bn?match.bn:match.en)}: ${escapeHtml(match.state)} · <a href="${escapeHtml(new URL(match.proof,origin).href)}">${bn?'প্রমাণ দেখুন':'View evidence'}</a><p>${escapeHtml(match.scope)}</p></li>`).join('');
 return `<!doctype html><html lang="${bn?'bn':'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Janun preparation pack</title><style>body{max-width:850px;margin:auto;padding:30px;font:17px/1.8 Arial;color:#183c2c}li{margin:20px 0;break-inside:avoid}a,code{overflow-wrap:anywhere}@media print{button{display:none}}</style><h1>Janun · জানুন</h1><h2>${bn?'আমার প্রস্তুতি ও নিশ্চিত করার প্রশ্ন':'My preparation and questions to confirm'}</h2><p>${bn?'নির্বাচিত প্রস্তুতির সহায়ক; অনুমোদন বা সম্পূর্ণ যোগ্যতার সিদ্ধান্ত নয়।':'Selected preparation guidance; not approval or a complete eligibility determination.'}</p><p>${changed.length} ${bn?'উৎসের পরিবর্তন দেখার বাকি':'source changes awaiting review'}</p><button onclick="window.print()">Print / Save PDF</button><h2>${bn?'শর্তের মিল':'Condition checks'}</h2><ul>${matches}</ul><h2>${bn?'কাজের ক্রম':'Preparation order'}</h2><ol>${rows}</ol><h2>${bn?'অফিসে নিশ্চিত করার প্রশ্ন':'Questions to confirm with the office'}</h2><ul>${questions.map(q=>'<li>'+escapeHtml(q)+'</li>').join('')}</ul><p>${escapeHtml(note)}</p><h2>${bn?'উৎসের সংস্করণ':'Source versions'}</h2>${[...new Set(tasks.flatMap(t=>t.refs))].map(ref=>`<p>${escapeHtml(references[ref]?.title||ref)}<br><code>${escapeHtml(references[ref]?.version||'unavailable')}</code><br><a href="${escapeHtml(ref.startsWith('doc:')?new URL(proofLink(ref.slice(4)),origin).href:baseEvidence.find(s=>s.id===ref)?.url||new URL('/proof',origin).href)}">${bn?'উৎস দেখুন':'View source'}</a></p>`).join('')}</html>`;
}
export const bundledCaseReferences=()=>caseReferences(baseEvidence,[]);
