import personas from './personas.json';
export const disclosure=['ডেমো তথ্য · উদাহরণমাত্র, আসল প্রতিবেদন নয়','Demo dataset — illustrative experiences, not real reports'];
export const offices:Record<string,string[]>={registrar:['নিবন্ধকের কার্যালয়','Registrar’s office'],passport:['পাসপোর্ট অফিস','Passport office'],land:['ভূমি অফিস','Land office'],election:['নির্বাচন অফিস','Election office'],social:['সমাজসেবা অফিস','Social services office'],other:['অন্য অফিস','Other office'],online:['অনলাইন','Online'],centre:['ডিজিটাল সেন্টার','Digital centre']};
export const costLabels=[['ফি','Fee'],['যাতায়াত','Travel'],['কাগজপত্র','Paperwork'],['সহায়তা','Assistance'],['দালাল/মধ্যস্থতাকারী','Broker/intermediary']];
export const label=['ডেমো উদাহরণ - কাল্পনিক, আসল হিসাবে ধরা হয়নি','Demo example - fictional, excluded from real counts'];
export const prefix='DEMO - not real reports';
export const verdictText=(text:string,demo:boolean)=>demo?'Demo example: '+prefix+'\n'+text:text;
export const tag=(id:string)=>({is_demo:true,isDemo:true,id:'demo-'+id,snapshot:'2026-12-14',label});
export const docNames:Record<string,string[]>={
 utility:['বিদ্যুৎ বা গ্যাস বিল','Utility bill'],proof:['প্রমাণপত্র','Supporting evidence'],NID:['এনআইডি','NID'],SSC:['এসএসসি সনদ','SSC certificate'],other:['অন্যান্য','Other document'],birth:['জন্মসনদ','Birth certificate'],hospital:['হাসপাতালের নথি','Hospital record'],form:['আবেদনের সারসংক্ষেপ','Application summary'],receipt:['রসিদ','Receipt'],passport:['আগের পাসপোর্ট','Prior passport'],deed:['দলিল','Deed'],record:['খতিয়ান','Land record'],tax:['খাজনার রসিদ','Tax receipt'],age:['বয়সের প্রমাণ','Age evidence'],photo:['ছবি','Photo'],account:['হিসাবের প্রমাণ','Account proof']
};
const documents:Record<string,string[]>={
 birth:['proof','NID','SSC','other'],birthDate:['birth','SSC','hospital','NID'],passport:['form','NID','receipt','birth','utility'],correction:['NID','SSC','birth','passport'],'e-mutation-application':['deed','record','tax','NID'],'team-deep-hsf-001':['NID','age','photo','account']
};

export const documentKeys=(service:string)=>[...new Set([...(documents[service]||['NID','SSC']),'other'])];
const sets=personas.map(({service,area,office,moderation,records})=>{
 const identity=(i:number)=>({...tag(service+'-'+area+'-'+i),service,area,createdAt:'2026-12-14T00:00:00Z'});
 const rows=records.map((record,i)=>({...identity(i),...record,office,amount:record.cost.reduce((a,b)=>a+b,0),status:'visible'}));
 return {service,area,rows,queue:moderation.map((status,i)=>({...identity(records.length+i),month:'2026-11',status}))}
});
const cell=(service:string,area:string)=>sets.find(s=>s.service===service&&s.area===area);
export const forCell=(service:string,area:string)=>cell(service,area)?.rows||[];
export const queued=(service:string,area:string)=>cell(service,area)?.queue||[];
export const visible=sets[0].rows,queue=sets[0].queue;
export function median(key:'days'|'amount',rows:{amount:number;days:number}[]=visible){
 const a=rows.map(r=>r[key]).sort((a,b)=>a-b);
 return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2
}
export const scenarios=sets.map(({service,area,rows,queue})=>{
 const values=rows.map(row=>row.amount);
 const count=(status:string)=>rows.filter(row=>row.outcome===status).length;
 return [service,area,rows.length,median('amount',rows),Math.min(...values),Math.max(...values),median('days',rows),count('completed'),count('no'),count('ongoing'),queue.filter(q=>q.status==='pending').length,queue.filter(q=>q.status==='held').length] as const
});
export const claims=[
 ['fee','৪৮ পৃষ্ঠা ৫ বছর ই-পাসপোর্টের সাধারণ ফি ৪,০২৫ টাকা।','Regular e-passport fee','E-passport regular fee for 48 pages, 5 years is Tk 4025.'],
 ['document','ই-পাসপোর্টের আবেদনপত্রে ছবি লাগানো বাধ্যতামূলক।','Photo requirement','A photo must be attached to the e-passport application form.'],
 ['deadline','পাসপোর্ট আবেদনের শেষ দিন শুক্রবার।','Deadline','Passport applications close on Friday.']
].map(([key,bn,title,en])=>({...tag(key),key,bn,title,en}));
