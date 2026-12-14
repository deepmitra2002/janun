import {latinDigits} from './citizen-text';
import {passportId,regularSource} from './passport-fee';
import {serviceEvidence} from './evidence';
import type {CheckedClaim} from './check';
export const birthId='team-sami-janun-cr-002';
export const birthSource={id:'birth-death-published-fee-schedule-0',url:'https://cocc.portal.gov.bd/pages/static-pages/6922df70933eb65569e22010',title:'Cumilla City Corporation · Birth registration fee schedule',title_bn:'কুমিল্লা সিটি কর্পোরেশন · জন্ম নিবন্ধন ফি তালিকা',checked_at:'2026-12-14'};
export const birthTopic=(q:string)=>/জন্ম|jon[mn]o|jonma|jonmo|jonno nibondhon|\bbirth\b|bdris/i.test(q);
export const birthPrice=(bn:boolean)=>bn?'জন্ম নিবন্ধনে জন্মতারিখ ছাড়া অন্য তথ্য সংশোধনের আবেদন ফি ৳৫০। জন্মতারিখ সংশোধনের আবেদন ফি ৳১০০।':'Birth registration correction costs ৳50 for information other than the date of birth. Correcting the date of birth costs ৳100.';
export function checkedDate(s:{url:string;checked_at?:string;verified_at?:string;last_checked?:string}){
 const url=s.url?.split(/[?#]/)[0].replace(/\/$/,'');
 return url===regularSource.url?regularSource.checked_at:url===birthSource.url?birthSource.checked_at:s.checked_at||s.verified_at||s.last_checked
}
export function feeClaim(claim:string,slug:string,bn:boolean):CheckedClaim|null{
 const q=latinDigits(claim).toLowerCase().replace(/(\d),(?=\d{3})/g,'$1');
 const passport=/passport|pasport|পাসপোর্ট/.test(q);
 const birth=birthTopic(q)&&(!passport||/birth registration|জন্ম নিবন্ধন|জন্মনিবন্ধন/.test(q))||(!passport&&/janun-cr-|birth-death-/.test(slug));
 if(!birth&&slug!==passportId)return null;
 const ev=birth?birthSource:regularSource;
 const reply=(status:CheckedClaim['status'],explanation:string,next_step:string,conditional=false):CheckedClaim=>({claim,status,explanation,next_step,evidence:[ev],conditional});
 const unclear=()=>reply('insufficient',bn?'একটি নির্দিষ্ট ফি ও সেবার ধরন লিখুন।':'Specify one application type and one fee.',bn?'সরকারি তালিকা দেখুন।':'Check the official schedule.');
 if(!/fee|fees|cost|taka|tk\b|bdt|ফি|টাকা|৳|খরচ/.test(q))return birth?unclear():null;
 if(/abroad|overseas|usd|mission|বিদেশ|not\b|doesn.t|নয়|নয়|নেই|except|without|জরিমানা|fine\b|additional|extra|delivery charge|broker/.test(q))return unclear();
 const amounts=q.replace(/\d+\s*[- ]?(?:pages?|পৃষ্ঠা|পাতা|pata|prishtha|years?|yrs?|বছর|boch[oö]r|bochor|bosor|%)/g,'').match(/\d+/g);
 if(amounts?.length!==1)return unclear();
 const amount=Number(amounts[0]);
 if(birth){
 if(!/correct|সংশোধ|shod|sod|change|update|সংশোধ/.test(q)&&amount<=100)return unclear();
 const dob=/জন্ম\s*তারিখ|dob\b|date of birth|birth date|jonmo tarikh/.test(q);
 const other=/নাম|name|other|অন্যান্য|onnanno/.test(q);
 const valid=dob?amount===100:other?amount===50:[50,100].includes(amount);
 return reply(!valid?'conflict':dob||other?'supported':'partial',birthPrice(bn),bn?'কোন তথ্য সংশোধন করবেন তা মিলিয়ে নিন।':'Check which field needs correcting.')
 }
 const pages=q.match(/(\d+)\s*[- ]?(?:pages?|পৃষ্ঠা|পাতা|pata|prishtha)/)?.[1];
 const years=q.match(/(\d+)\s*[- ]?(?:years?|yrs?|বছর|bochor|bosor)/)?.[1]??(/five years?/.test(q)?'5':/ten years?/.test(q)?'10':undefined);
 const speed=/super[ -]?express|সুপার|অতি জরুরি/.test(q)?'super_express':/express|এক্সপ্রেস|জরুরি/.test(q)?'express':/regular|ordinary|normal|সাধারণ|সাধারন|sadharon/.test(q)?'regular':'';
 const rows=serviceEvidence(passportId).fee_rows.filter(r=>r.applicant_group==='domestic'&&(!pages||r.pages===pages)&&(!years||r.validity_years===years)&&(!speed||r.delivery_type===speed));
 if(!rows.length)return unclear();
 const matched=rows.find(r=>Number(r.amount)===amount);
 const r=matched??rows[0],n=(v:string)=>Number(v).toLocaleString(bn?'bn-BD':'en-GB');
 const delivery=bn?(r.delivery_type==='regular'?'সাধারণ':r.delivery_type==='express'?'জরুরি':'অতি জরুরি'):r.delivery_type.replace('_',' ');
 const missing=[!pages&&(bn?'পৃষ্ঠা সংখ্যা':'pages'),!years&&(bn?'মেয়াদ':'validity'),!speed&&(bn?'সরবরাহের ধরন':'delivery speed')].filter(Boolean);
 const description=bn?'দেশে '+n(r.pages)+' পৃষ্ঠা, '+n(r.validity_years)+' বছর, '+delivery+' সরবরাহে ভ্যাটসহ ফি ৳'+n(r.amount)+'।':'Domestic '+delivery+' delivery, '+r.pages+' pages, '+r.validity_years+' years, costs Tk '+n(r.amount)+' including VAT.';
 return reply(!matched?'conflict':missing.length?'partial':'supported',(!matched?(bn?'দাবির অঙ্ক সরকারি তালিকার সঙ্গে মেলে না। ':'The amount does not match the listed options. '):'')+description,missing.length?(bn?'উল্লেখ করুন — ':'Specify ')+missing.join(', '):bn?'সরকারি ফি তালিকা মিলিয়ে নিন।':'Check the official fee schedule.',!!matched&&!!missing.length)
}
