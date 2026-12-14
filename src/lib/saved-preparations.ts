import {currentCardChecks,type NoticeImpact} from './notices';
import {cardGuides,restoreCardChecks,CARD_RELEASE,type CardText} from './card-guides';
import {guidedKey,restoreGuided} from './guided';
import {caseKey,restoreCase} from './case-plan';
import {preparationKey,readPreparation} from './preparation';
export type SavedPreparation={id:string;name:CardText;href:string;count:number;total?:number;kind:'card'|'questions'|'services';needsReview:boolean};
export function savedPreparations(get:(key:string)=>string|null,impacts:NoticeImpact[]=[]){const items:SavedPreparation[]=[];let unavailable=false;
 const read=(key:string)=>{try{return get(key)}catch{unavailable=true;return null}};
 for(const guide of cardGuides){const raw=read('janun-card-preparation-v1:'+guide.slug);try{const value=JSON.parse(raw||'null');if(!Array.isArray(value?.checked)||!value.checked.some((id:unknown)=>typeof id==='string'&&/^prep-\d+$/.test(id)))continue;const restored=restoreCardChecks(raw,guide),checked=currentCardChecks(restored,value.noticeTokens||{},impacts.filter(i=>i.serviceSlug===guide.slug));items.push({id:guide.slug,name:guide.name,href:'/cards/'+guide.slug+'#preparation',count:checked.length,total:guide.checklist.length,kind:'card',needsReview:value.release!==CARD_RELEASE||checked.length!==restored.length})}catch{}}
 const guided=restoreGuided(read(guidedKey));if(guided&&Object.keys(guided.answers).length)items.push({id:'guided-passport',name:{en:'Passport preparation',bn:'পাসপোর্টের প্রস্তুতি'},href:'/prepare',count:Object.keys(guided.answers).length,kind:'questions',needsReview:false});
 const plan=restoreCase(read(caseKey));if(plan&&Object.keys(plan.answers).length)items.push({id:'combined-case',name:{en:'Combined evidence plan',bn:'একত্র প্রস্তুতির পরিকল্পনা'},href:'/case',count:Object.keys(plan.answers).length,kind:'questions',needsReview:false});
 const workspace=readPreparation(read(preparationKey));if(workspace&&(workspace.services.length||workspace.goal.trim()))items.push({id:'service-plan',name:{en:'My service preparation plan',bn:'আমার সেবার প্রস্তুতির পরিকল্পনা'},href:'/workspace#service-plan',count:workspace.services.length,kind:'services',needsReview:false});
 return {items,unavailable};
}
