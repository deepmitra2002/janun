export type DocSection={id:string;title:string;titleBn:string;body:string;bodyBn:string;style:'paragraph'|'bullets'|'quote';enabled:boolean};
export type TeamMember={id:string;name:string;role:string;email:string;photo:string};
export type DocContent={title:string;titleBn:string;summary:string;summaryBn:string;teamName:string;members:TeamMember[];sections:DocSection[]};
export type DocVisibility={mode:'public'|'off'|'scheduled';startsAt:string;endsAt:string};
export function defaultVisibility():DocVisibility{return {mode:'public',startsAt:'2026-06-09T18:00:00.000Z',endsAt:'2026-06-14T17:59:59.999Z'}};
export function docsAvailable(settings:DocVisibility,now=Date.now()){return settings.mode==='public'||settings.mode==='scheduled'&&now>=Date.parse(settings.startsAt)&&now<=Date.parse(settings.endsAt)}
export function validateVisibility(input:unknown):DocVisibility{
 const v=input as DocVisibility;if(!v||!['public','off','scheduled'].includes(v.mode))throw new Error('Choose public, off or scheduled.');
 if(typeof v.startsAt!=='string'||typeof v.endsAt!=='string'||!Number.isFinite(Date.parse(v.startsAt))||!Number.isFinite(Date.parse(v.endsAt))||Date.parse(v.endsAt)<=Date.parse(v.startsAt))throw new Error('End date must be after start date.');
 return {mode:v.mode,startsAt:new Date(v.startsAt).toISOString(),endsAt:new Date(v.endsAt).toISOString()};
}
function text(v:unknown,max:number,required=false){if(typeof v!=='string'||v.length>max||required&&!v.trim())throw new Error('A required text field is empty or too long.');return v.trim()}
export function validateContent(input:unknown):DocContent{
 const c=input as DocContent;if(!c||!Array.isArray(c.sections)||c.sections.length<1||c.sections.length>40||!Array.isArray(c.members)||c.members.length>15)throw new Error('Provide 1–40 sections and up to 15 team members.');
 const ids=new Set<string>();const sections=c.sections.map(s=>{if(!s||!/^[-a-z0-9]{1,60}$/.test(s.id)||ids.has(s.id)||!['paragraph','bullets','quote'].includes(s.style)||typeof s.enabled!=='boolean')throw new Error('Sections need unique IDs and a valid style.');ids.add(s.id);return {id:s.id,title:text(s.title,160,true),titleBn:text(s.titleBn,160),body:text(s.body,12000),bodyBn:text(s.bodyBn,12000),style:s.style,enabled:s.enabled}});
 const memberIds=new Set<string>();const members=c.members.map(m=>{const id=text(m.id,100,true);if(memberIds.has(id))throw new Error('Team member IDs must be unique.');memberIds.add(id);const email=text(m.email,200);if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Provide a valid team email.');const photo=text(m.photo,180000);if(photo&&!/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(photo))throw new Error('Use the profile photo upload; remote or SVG images are not accepted.');return {id,name:text(m.name,160,true),role:text(m.role,160,true),email,photo}});
 return {title:text(c.title,200,true),titleBn:text(c.titleBn,200),summary:text(c.summary,1200,true),summaryBn:text(c.summaryBn,1200),teamName:text(c.teamName,160),members,sections};
}
export function contentMarkdown(c:DocContent){return '# '+c.title+'\n\n'+c.summary+'\n\n'+c.sections.filter(s=>s.enabled).map(s=>'## '+s.title+'\n\n'+s.body).join('\n\n')+'\n\n## '+(c.teamName||'Team')+'\n\n'+c.members.map(m=>'- '+m.name+' — '+m.role+(m.email?' — '+m.email:'')).join('\n')}
export function toDhakaInput(iso:string){return new Date(Date.parse(iso)+6*3600000).toISOString().slice(0,16)}
export function fromDhakaInput(local:string){return new Date(local+':00+06:00').toISOString()}
