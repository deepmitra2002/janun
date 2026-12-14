export type EvidenceSource={id:string;revision:string;title:string;url:string;page:string;quote:string;explanation_en:string;explanation_bn:string;observedAt:string;demo?:boolean};
export const baseEvidence:EvidenceSource[]=[
 {id:'passport-identity',revision:'observed-2026-12-05',title:'DIP e-Passport application form',url:'https://www.epassport.gov.bd/api/v1/registrations/download-offline-form',page:'1',quote:'Full Name (as per NID/BRC)',explanation_en:'Prepare the name and birth details used in the identity record for the application.',explanation_bn:'আবেদনের জন্য পরিচয় নথিতে থাকা নাম ও জন্মের তথ্য প্রস্তুত রাখুন।',observedAt:'2026-12-05'},
 {id:'passport-reissue',revision:'observed-2026-12-05',title:'DIP e-Passport application form',url:'https://www.epassport.gov.bd/api/v1/registrations/download-offline-form',page:'1–3',quote:'Photocopy of Previous Passport',explanation_en:'For reissue preparation, review the previous-passport fields and the form’s instructions for changes.',explanation_bn:'পুনরায় ইস্যুর প্রস্তুতিতে আগের পাসপোর্টের তথ্য ও পরিবর্তনের নির্দেশনা দেখুন।',observedAt:'2026-12-05'},
 {id:'passport-employment',revision:'observed-2026-12-05',title:'DIP e-Passport application form',url:'https://www.epassport.gov.bd/api/v1/registrations/download-offline-form',page:'1, 3',quote:'GO/NOC/Others',explanation_en:'The form includes government-order and NOC fields. Ask the office which apply to your employment category.',explanation_bn:'ফরমে সরকারি আদেশ ও NOC-এর ঘর আছে। আপনার চাকরির ক্ষেত্রে কী প্রযোজ্য অফিসে নিশ্চিত করুন।',observedAt:'2026-12-05'},
 {id:'demo-office',revision:'demo-1',title:'Fictional office preparation notice',url:'',page:'Demo',quote:'Bring your appointment reference.',explanation_en:'Fictional example used to demonstrate an update affecting a saved plan.',explanation_bn:'সংরক্ষিত পরিকল্পনায় পরিবর্তনের প্রভাব দেখানোর কাল্পনিক উদাহরণ।',observedAt:'2026-12-05',demo:true},
];
export type GuidedAnswers=Record<string,string>;
export type GuidedTask={id:string;en:string;bn:string;sourceId:string;action?:string};
export type GuidedQuestion={id:string;en:string;bn:string;why_en:string;why_bn:string;sourceId:string;options:{value:string;en:string;bn:string}[]};
const yesNo=[{value:'yes',en:'Yes',bn:'হ্যাঁ'},{value:'no',en:'No',bn:'না'},{value:'unsure',en:'Not sure',bn:'নিশ্চিত নই'}];
export function guidedQuestions(answers:GuidedAnswers):GuidedQuestion[]{
 const questions:GuidedQuestion[]=[{id:'application',en:'Which application are you preparing?',bn:'কোন আবেদনের প্রস্তুতি নিচ্ছেন?',why_en:'The official form has separate instructions for new applications and reissue.',why_bn:'সরকারি ফরমে নতুন আবেদন ও পুনরায় ইস্যুর আলাদা নির্দেশনা রয়েছে।',sourceId:'passport-reissue',options:[{value:'new',en:'First passport',bn:'প্রথম পাসপোর্ট'},{value:'reissue',en:'Reissue or renewal',bn:'পুনরায় ইস্যু বা নবায়ন'}]}];
 if(!answers.application)return questions;
 questions.push({id:'identity',en:'Do you have the identity record you plan to use?',bn:'ব্যবহারের জন্য পরিচয় নথি আছে?',why_en:'The application form references NID/BRC information. The office confirms which record applies.',why_bn:'আবেদন ফরমে NID/BRC-এর তথ্যের উল্লেখ আছে। কোন নথি প্রযোজ্য অফিস নিশ্চিত করে।',sourceId:'passport-identity',options:yesNo});
 if(answers.identity==='yes')questions.push({id:'matching',en:'Have you checked that the name and birth details agree?',bn:'নাম ও জন্মের তথ্য মিলিয়ে দেখেছেন?',why_en:'Checking the details helps you prepare the form consistently with the identity record.',why_bn:'তথ্য মেলালে পরিচয় নথি অনুযায়ী ফরম প্রস্তুত করা সহজ হয়।',sourceId:'passport-identity',options:yesNo});
 if(answers.application==='reissue')questions.push({id:'changes',en:'Do you intend to change information from the previous passport?',bn:'আগের পাসপোর্টের তথ্য পরিবর্তন করতে চান?',why_en:'The form gives different page instructions when changes are requested.',why_bn:'পরিবর্তনের জন্য ফরমে ভিন্ন পৃষ্ঠা পূরণের নির্দেশনা রয়েছে।',sourceId:'passport-reissue',options:yesNo});
 questions.push({id:'employment',en:'Are you preparing as a government employee?',bn:'সরকারি চাকরিজীবী হিসেবে প্রস্তুতি নিচ্ছেন?',why_en:'This determines whether to ask the office about the employment-related fields.',why_bn:'চাকরি-সংক্রান্ত ঘর নিয়ে অফিসে প্রশ্ন করা প্রয়োজন কি না তা বোঝার জন্য।',sourceId:'passport-employment',options:yesNo});
 return questions;
}
export function visibleAnswers(answers:GuidedAnswers):GuidedAnswers {
 const visible=new Set(guidedQuestions(answers).map(question=>question.id));
 return Object.fromEntries(Object.entries(answers).filter(([id])=>visible.has(id)));
}
export function guidedTasks(answers:GuidedAnswers,demo=false):GuidedTask[]{
 if(!answers.application)return [];
 const tasks:GuidedTask[]=[{id:'identity',en:answers.identity==='yes'?'Prepare the identity-record details for the form.':'Confirm the applicable identity record with the passport office.',bn:answers.identity==='yes'?'ফরমের জন্য পরিচয় নথির তথ্য প্রস্তুত রাখুন।':'প্রযোজ্য পরিচয় নথি পাসপোর্ট অফিসে নিশ্চিত করুন।',sourceId:'passport-identity'}];
 if(answers.identity==='yes' && answers.matching!=='yes')tasks.push({id:'matching',en:'Compare the name and birth details and review any differences.',bn:'নাম ও জন্মের তথ্য তুলনা করে অমিল দেখুন।',sourceId:'passport-identity',action:'/documents'});
 if(answers.application==='reissue')tasks.push({id:'reissue',en:'Review the previous-passport fields and reissue instructions.',bn:'আগের পাসপোর্টের তথ্য ও পুনরায় ইস্যুর নির্দেশনা দেখুন।',sourceId:'passport-reissue'});
 if(answers.application==='reissue' && answers.changes!=='no')tasks.push({id:'changes',en:'Review the form’s change fields and ask which supporting records apply.',bn:'পরিবর্তনের ঘর দেখুন এবং প্রযোজ্য সহায়ক নথি অফিসে নিশ্চিত করুন।',sourceId:'passport-reissue'});
 if(answers.employment!=='no')tasks.push({id:'employment',en:'Ask whether GO, NOC or another employment record applies.',bn:'GO, NOC বা অন্য চাকরি-সংক্রান্ত নথি প্রযোজ্য কি না জেনে নিন।',sourceId:'passport-employment'});
 if(demo)tasks.push({id:'demo-appointment',en:'Review the fictional appointment preparation notice.',bn:'কাল্পনিক অ্যাপয়েন্টমেন্ট প্রস্তুতির নোটিশ দেখুন।',sourceId:'demo-office'});
 return tasks;
}
export type GuidedSaved={version:1;answers:GuidedAnswers;checked:Record<string,string>;baseline:Record<string,string>;demo:boolean;savedAt:string};
export const guidedKey='janun-guided-passport-v1';
export function restoreGuided(raw:string|null):GuidedSaved|null {
 try{const data=JSON.parse(raw||'null');if(data?.version!==1||!data.answers||typeof data.answers!=='object'||Array.isArray(data.answers))return null;const valid=Object.entries(data.answers).every(([key,value])=>['application','identity','matching','changes','employment'].includes(key)&&typeof value==='string'&&['new','reissue','yes','no','unsure'].includes(value));if(!valid)return null;return {version:1,answers:visibleAnswers(data.answers),checked:data.checked&&typeof data.checked==='object'?data.checked:{},baseline:data.baseline&&typeof data.baseline==='object'?data.baseline:{},demo:data.demo===true,savedAt:typeof data.savedAt==='string'?data.savedAt:''}}catch{return null}
}
export function taskRevision(task:GuidedTask,answers:GuidedAnswers,source:EvidenceSource):string {
 return JSON.stringify([source.revision,task.en,task.id==='identity'?answers.identity:'',task.id==='changes'?answers.changes:'']);
}
export function changedSources(baseline:Record<string,string>,sources:EvidenceSource[]):EvidenceSource[]{return sources.filter(source=>baseline[source.id] && baseline[source.id]!==source.revision)}
