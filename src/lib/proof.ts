import manifest from './proof-manifest.json';
export type ProofDocument={id:string;title:string;path:string;url:string;authority:string;publication:string;status:string;services:{slug:string;name:string}[];sha256:string;pages:number;textPages:number};
export type ProofPage={page:number;text:string;searchable:boolean};
export type ProofText={id:string;sha256:string;pages:ProofPage[]};
export const proofDocuments=manifest as ProofDocument[];
export const meritDocument='ba6b2b9cd2a1046c702448d0';
export function normalizeProof(text:string){return text.normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim()}
export function proofLink(id:string,page=1,quote=''){return '/proof?'+new URLSearchParams({doc:id,page:String(page),q:quote}).toString()}
export function highlightItems(items:string[],quote:string):number[]{
 const q=normalizeProof(quote);if(q.length<2)return [];
 let whole='';const ranges=items.map(text=>{const start=whole.length;whole+=normalizeProof(text)+' ';return {start,end:whole.length-1}});let from=0;const selected=new Set<number>();let count=0;
 while(count++<50){const start=whole.indexOf(q,from);if(start<0)break;const end=start+q.length;ranges.forEach((r,i)=>{if(r.start<end&&r.end>start)selected.add(i)});from=end}
 return [...selected];
}
export function searchProof(pages:ProofPage[],query:string){const q=normalizeProof(query);if(q.length<2)return [];return pages.flatMap(page=>page.text.split('\n').filter(line=>normalizeProof(line).includes(q)).slice(0,8).map(line=>({page:page.page,quote:line}))).slice(0,40)}
export function compareProof(a:ProofPage[],b:ProofPage[]){
 const left=a.flatMap(p=>p.text.split('\n').map(text=>({page:p.page,text}))).filter(x=>normalizeProof(x.text).length>8),right=b.flatMap(p=>p.text.split('\n').map(text=>({page:p.page,text}))).filter(x=>normalizeProof(x.text).length>8);
 const l=new Set(left.map(x=>normalizeProof(x.text))),r=new Set(right.map(x=>normalizeProof(x.text)));
 return {leftOnly:left.filter(x=>!r.has(normalizeProof(x.text))).slice(0,40),rightOnly:right.filter(x=>!l.has(normalizeProof(x.text))).slice(0,40),unreadable:a.some(p=>!p.searchable)||b.some(p=>!p.searchable)};
}
export type DocumentDecision={pair:string;version:number;left:string;right:string;relation:'left_supersedes'|'right_supersedes'|'different_scope'|'unresolved';note:string;reviewedAt:string};
export function documentPair(left:string,right:string){return [left,right].sort().join(':')}
