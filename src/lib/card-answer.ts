import {cardText,type CardGuide} from './card-guides';
export function cardQuestionIntent(question:string){if(/both|together|difference|পার্থক্য|একসঙ্গে|একসাথে|বাতিল|cancel|সমন্বয়/i.test(question)||/tcb|টিসিবি/i.test(question)&&/family|ফ্যামিলি/i.test(question)&&/\b(and|vs)\b|এবং|(?:^|\s)ও(?:\s|$)/i.test(question))return 'interaction';if(/fee|cost|price|ফি|দাম|খরচ/i.test(question))return 'fees';if(/deadline|time|শেষ|সময়|কবে/i.test(question))return 'timing';if(/document|need|require|কাগজ|নথি|লাগ|lagbe|lage/i.test(question))return 'documents';if(/eligib|যোগ্য|কারা|কে পা/i.test(question))return 'selection';return 'overview';}
export function cardAnswerText(g:CardGuide,question:string,bn:boolean){const t=(v:Parameters<typeof cardText>[0])=>cardText(v,bn);const intent=cardQuestionIntent(question);let lines:string[]=[];
 if(intent==='documents')lines=[bn?'যা আগে গুছিয়ে রাখবেন:':'Prepare these items first:',...g.checklist.map((item,i)=>`${i+1}. ${t(item.text)}`)];
 else if(intent==='fees')lines=[t(g.fee)];
 else if(intent==='timing')lines=[t(g.timing)];
 else if(intent==='selection')lines=g.sections.find(s=>s.id==='selection')!.items.map(item=>t(item.text));
 else if(intent==='interaction')lines=(g.sections.find(s=>s.id==='other-benefits')?.items.map(item=>t(item.text))||[t(g.summary)]);
 else lines=[t(g.summary),t(g.benefit)];
 return [bn?'উৎসভিত্তিক নির্দেশনা · স্বাধীন পর্যালোচনা বাকি।':'Source-based guidance · independent review pending.',t(g.name),...lines,t(g.coverage),(bn?'পরের কাজ: ':'Next step: ')+t(g.contact),bn?'এটি প্রস্তুতির তালিকা; আবেদন বা যোগ্যতার সিদ্ধান্ত নয়। নিচে নির্দিষ্ট গাইড, প্রস্তুতি ও মূল উৎস খুলুন।':'This is preparation guidance, not an application or eligibility decision. Open the specific guide, preparation checklist and original sources below.'].join('\n\n');
}
