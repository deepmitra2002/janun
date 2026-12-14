import type {CardText} from './card-guides';
export type NoticeLink={url:string;title:string};
export type WatchSource={id:string;name:CardText;url:string;services:string[]};
export const watchSources:WatchSource[]=[
 {id:'msw-notices',name:{en:'Ministry of Social Welfare notices',bn:'সমাজকল্যাণ মন্ত্রণালয়ের নোটিশ'},url:'https://msw.gov.bd/pages/notices',services:['family-card']},
 {id:'moa-notices',name:{en:'Ministry of Agriculture notices',bn:'কৃষি মন্ত্রণালয়ের নোটিশ'},url:'https://moa.gov.bd/pages/notices',services:['krishok-card']},
 {id:'mincom-notices',name:{en:'Ministry of Commerce notices',bn:'বাণিজ্য মন্ত্রণালয়ের নোটিশ'},url:'https://mincom.gov.bd/pages/notices',services:['tcb-smart-family-card']}
];
export type NoticeImpact={id:string;candidateId:string;revision:number;serviceSlug:string;taskIds:string[];heading:CardText;before:CardText;after:CardText;quote:string;sourceUrl:string;sourceDate:string;reviewNote:string;publishedAt:string};
export type WatchStatus={id:string;name:CardText;url:string;checkedAt:string|null;lastSuccess:string|null;status:string;error:string|null;nextCheck:string|null;pending:number;noticeCount:number};
export function decodeNoticeText(text:string){return text.replace(/<[^>]*>/g,' ').replace(/&#(x[\da-f]+|\d+);/gi,(_,v)=>{const n=v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):parseInt(v,10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):' '}).replace(/&nbsp;|&amp;|&quot;|&lt;|&gt;|&#39;/g,v=>({'&nbsp;':' ','&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>'} as Record<string,string>)[v]||"'").normalize('NFC').replace(/\s+/g,' ').trim();}
export function noticeLinks(html:string,source:WatchSource){
 const clean=html.replace(/<!--([\s\S]*?)-->/g,'').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
 const links=new Map<string,NoticeLink>();
 const collect=(fragment:string,rowTitle?:string)=>{const anchors=/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;let match;while((match=anchors.exec(fragment))){try{const url=new URL(decodeNoticeText(match[1]),source.url),title=rowTitle||decodeNoticeText(match[2]);if(url.protocol!=='https:'||![new URL(source.url).hostname,'www.'+new URL(source.url).hostname].includes(url.hostname)||url.username||url.password||url.port||!/^\/pages\/notices\/[^/]+/.test(url.pathname)||title.length<3||title.length>1000||(!rowTitle&&/^(দেখুন|view|details|read more)$/i.test(title)))continue;url.hash='';url.search='';if(rowTitle||!links.has(url.href))links.set(url.href,{url:url.href,title})}catch{}}};
 // The official National Portal places the title in a separate table cell;
 // the detail anchor itself says only “দেখুন”. Never fingerprint that label.
 for(const row of clean.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)||[]){const title=row.match(/<td\b[^>]*data-column\s*=\s*["']title["'][^>]*>([\s\S]*?)<\/td>/i);if(title)collect(row,decodeNoticeText(title[1]))}
 collect(clean);return [...links.values()].sort((a,b)=>a.url.localeCompare(b.url)).slice(0,100);
}
export function noticeDelta(before:NoticeLink[],after:NoticeLink[]){const old=new Map(before.map(x=>[x.url,x.title])),next=new Map(after.map(x=>[x.url,x.title]));return {added:after.filter(x=>!old.has(x.url)),removed:before.filter(x=>!next.has(x.url)),changed:after.filter(x=>old.has(x.url)&&old.get(x.url)!==x.title)};}
export function taskNoticeToken(impacts:NoticeImpact[],taskId:string){return impacts.filter(i=>i.taskIds.includes(taskId)).map(i=>i.id+':'+i.revision).sort().join('|')||'base';}
export function currentCardChecks(checked:string[],tokens:Record<string,string>,impacts:NoticeImpact[]){return [...new Set(checked)].filter(id=>(tokens[id]||'base')===taskNoticeToken(impacts,id));}
export function validNoticeTask(slug:string,task:string){const count=slug==='family-card'?4:['krishok-card','tcb-smart-family-card'].includes(slug)?3:0;return /^prep-[0-9]$/.test(task)&&Number(task.slice(5))<count;}
