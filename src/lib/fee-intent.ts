import {feeLanguage,feeIntent} from './fee-language';
import {nidNotice,nidCalc} from './citizen-sources';
import type {Answer,Source} from './api';
import {cardGuides,CARD_RELEASE} from './card-guides';
import {birthSource,birthTopic} from './fee-check';

export function guideFee(raw:string,choice:string):Answer|null{
 const q=raw.normalize('NFC').toLowerCase();
 if(!feeIntent(q)||/passport|পাসপোর্ট|পাসপোট/.test(q))return null;
 const lang=feeLanguage(q,choice);
 const say=(bn:string,latin:string,en:string)=>lang==='bn'?bn:lang==='banglish'?latin:en;
 const source=(id:string,url:string,title:string,title_bn:string):Source=>({id,url,title,title_bn,checked_at:'2026-12-15'});
 const reply=(slug:string,name_bn:string,name_en:string,answer:string,sources:Source[],request_id=slug+'-fees'):Answer=>{
  const card=cardGuides.some(c=>c.slug===slug);
  return {answer,sources,request_id,status:'answered',needs_clarification:false,language:lang,
   related_services:[{slug,name_bn,name_en,guide_url:(card?'/cards/':'/services/')+slug,preparation_url:card?'/cards/'+slug+'#preparation':'/workspace?service='+slug}]};
 };
 if(/নামজারি|নামজারী|খারিজ|nam[ -]?ja+ri|namjary|mutation|kharij/.test(q)&&!/review|রিভিউ/.test(q))
  return reply('e-mutation-application','নামজারি','Land mutation',say(
   '৳১,১৭০ মোট। আবেদনের সময় কোর্ট ফি ৳২০ + নোটিশ ফি ৳৫০। মঞ্জুর হলে ডিসিআর ফি ৳১,১০০।',
   '৳1,170 mot. Abedoner shomoy court fee ৳20 + notice fee ৳50. Monjur hole DCR fee ৳1,100.',
   '৳1,170 in total. Pay the ৳20 court fee and ৳50 notice fee when applying, then ৳1,100 for the DCR after approval.'),
   [source('land-fees','https://lsg-portal.land.gov.bd/vumisheba-fee?lang=bn','Ministry of Land · Service fees','ভূমি মন্ত্রণালয় · সেবার ফি')]);
 if(/\bnid\b|national id|এনআইডি|জাতীয় পরিচয়/.test(q)&&!/lost|reissue|হারানো|duplicate|new nid|নতুন/.test(q))
  return reply('team-sami-janun-id-002','এনআইডি সংশোধন','NID correction',say(
   '৳২৩০ প্রথমবার কার্ডের তথ্য সংশোধন (ভ্যাটসহ)। দ্বিতীয়বার ৳৩৪৫, এরপর ৳৪৬০। শুধু অন্যান্য তথ্য ৳১১৫/২৩০/৩৪৫। উভয় ধরনের তথ্য ৳৩৪৫/৪৬০/৫৭৫।',
   '৳230 prothombar NID card er tottho shongshodhon (VAT shoho). Ditiyobar ৳345, pore ৳460. Shudhu onno tottho ৳115/230/345. Dui dhoroner tottho ৳345/460/575.',
   '৳230 for the first printed NID correction including VAT, ৳345 for the second and ৳460 thereafter. Other data only costs ৳115/230/345. Both together cost ৳345/460/575.'),
   [{...source('nid-fees',nidNotice,'Election Commission · Fee schedule','নির্বাচন কমিশন · ফি তালিকা'),checked_at:'2026-12-13'},source('nid-calc',nidCalc,'Election Commission · Fee calculator','নির্বাচন কমিশন · ফি হিসাব')]);
 if(birthTopic(q)&&!/abroad|বিদেশ|duplicate|নকল/.test(q)){
  const edit=/সংশোধ|correct|(?:s|sh)[ao]n[g]?(?:s|sh)[ao]d|change|poriborton|ভুল/.test(q);
  return reply(edit?'team-sami-janun-cr-002':'team-sami-janun-cr-001',edit?'জন্ম নিবন্ধন সংশোধন':'জন্ম নিবন্ধন',edit?'Birth correction':'Birth registration',edit?say(
   '৳৫০ জন্মতারিখ ছাড়া অন্য তথ্য সংশোধনে। জন্মতারিখ সংশোধনে ৳১০০।',
   '৳50 jonmotarikh chara onno tottho shongshodhone. Jonmotarikh shongshodhone ৳100.',
   '৳50 to correct other details and ৳100 to correct the date of birth.'):say(
   '৳০ জন্মের ৪৫ দিনের মধ্যে। এরপর ৫ বছর পর্যন্ত ৳২৫, ৫ বছরের পর ৳৫০।',
   '৳0 jonmer 45 diner moddhe. Erpor 5 bochor porjonto ৳25, tarpor ৳50.',
   '৳0 within 45 days of birth, ৳25 after 45 days through five years and ৳50 thereafter.'),[birthSource],edit?'birth-correction-fees':'birth-registration-fees');
 }
 const index=/tcb|টিসিবি/.test(q)?2:/krish[ao]k|krisok|farmer|কৃষক/.test(q)?1:/family[ -]?card|ফ্যামিলি কার্ড/.test(q)?0:-1;
 if(index<0)return null;
 const c=cardGuides[index];
 const sources:Source[]=c.sources.map(s=>({id:s.id,title:s.title.en,title_bn:s.title.bn,url:s.url,checked_at:CARD_RELEASE}));
 if(index===1)sources.reverse();
 const free=index===0&&!/lost|replace|হারানো/.test(q);
 const answer=free?say('৳০ ফ্যামিলি কার্ড ইস্যু করতে। নির্বাচনের প্রতিশ্রুতিতে কাউকে টাকা দেবেন না।','৳0 Family Card pete. Card koriye dewar kotha bole keu taka chaile deben na.','৳0 for Family Card issuance. Do not pay anyone promising selection.'):
 say('নির্দিষ্ট ফি নিশ্চিত করা যায়নি। সংশ্লিষ্ট দপ্তরে যাচাই করুন।','Nirdishto fee nishchit noy. Office e jachai korun.','The cited material does not specify this fee. Confirm with the issuing office.');
 return reply(c.slug,c.name.bn,c.name.en,answer,sources);
}
