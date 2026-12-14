import {conditionMatches,caseTasks,taskAvailability,caseTaskToken,bundledCaseReferences,recoveryQuestions} from './case-plan';
import {highlightItems,compareProof,searchProof} from './proof';
import {restoreGuided} from './guided';
export function runEvaluation(){const refs=bundledCaseReferences();const tasks=caseTasks(['passport'],{identity:'yes'});const done={details:caseTaskToken(tasks[0],{identity:'yes'},refs)};
 const checks:{name:string;run:()=>boolean}[]=[
 {name:'Unknown identity answer remains unresolved',run:()=>conditionMatches(['passport'],{})[0].state==='unknown'},
 {name:'Missing identity record requests review',run:()=>conditionMatches(['passport'],{identity:'no'})[0].state==='action'},
 {name:'Self-reported identity preparation matches only the selected condition',run:()=>conditionMatches(['passport'],{identity:'yes'})[0].state==='matched'},
 {name:'Unknown scholarship programme cannot match completed-credit condition',run:()=>conditionMatches(['merit'],{completed:'40'})[0].state==='unknown'},
 {name:'29 undergraduate credits do not match archived 30-credit condition',run:()=>conditionMatches(['merit'],{program:'ug',completed:'29'})[0].state==='action'},
 {name:'30 undergraduate credits match selected completed-credit condition',run:()=>conditionMatches(['merit'],{program:'ug',completed:'30'})[0].state==='matched'},
 {name:'Law semester load uses 15-credit condition',run:()=>conditionMatches(['merit'],{program:'law',current:'12',previous:'15'})[1].state==='action'},
 {name:'Pharmacy semester load uses 18-credit condition',run:()=>conditionMatches(['merit'],{program:'pharmacy',current:'18',previous:'18'})[1].state==='matched'},
 {name:'Postgraduate quarter cannot be checked without programme total',run:()=>conditionMatches(['merit'],{program:'pg',completed:'12'})[0].state==='unknown'},
 {name:'Negative academic input cannot match a condition',run:()=>conditionMatches(['merit'],{program:'ug',completed:'-4'})[0].state==='unknown'},
 {name:'Retake or W/F requires condition review',run:()=>conditionMatches(['merit'],{history:'issue'})[2].state==='action'},
 {name:'Shared detail-review task appears once across goals',run:()=>caseTasks(['passport','study','merit'],{}).filter(t=>t.id==='details').length===1},
 {name:'Preceding task blocks later completion',run:()=>taskAvailability(tasks,{}, {identity:'yes'},refs,[]).find(s=>s.task.id==='identity')!.blocked},
 {name:'Valid preceding completion unlocks identity preparation',run:()=>!taskAvailability(tasks,done,{identity:'yes'},refs,[]).find(s=>s.task.id==='identity')!.blocked},
 {name:'Changed source blocks affected tasks',run:()=>taskAvailability(tasks,done,{identity:'yes'},refs,['passport-identity']).find(s=>s.task.id==='identity')!.blocked},
 {name:'Citation highlight maps an exact phrase across PDF spans',run:()=>highlightItems(['An undergraduate','requires 30 credits','for preparation'],'requires 30 credits').join(',')==='1'},
 {name:'Absent citation does not create a highlight',run:()=>highlightItems(['No supporting passage'],'guaranteed approval').length===0},
 {name:'Scanned pages keep document comparison incomplete',run:()=>compareProof([{page:1,text:'',searchable:false}],[{page:1,text:'A readable passage',searchable:true}]).unreadable},
 {name:'Search result keeps the actual source page',run:()=>searchProof([{page:3,text:'Document evidence',searchable:true}],'evidence')[0].page===3},
 {name:'Malformed saved preparation does not restore',run:()=>restoreGuided('{')===null},
 {name:'Payment recovery asks for confirmation before another payment',run:()=>recoveryQuestions('payment',false)[0].includes('before I pay again')}
 ];return checks.map(check=>{try{return {name:check.name,passed:check.run()}}catch{return {name:check.name,passed:false}}});
}
