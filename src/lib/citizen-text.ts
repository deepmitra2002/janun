import strings from "./catalogue-bn.json";
import type { DemoService } from "./demo";
const messages = new Map(Object.entries(strings));
const supplement:Record<string,string[][]>={
 'team-sami-janun-cr-002':[['If a parent without a birth number is deceased and you were born after 1 January 2001, include proof of death to correct that parent’s name.','মৃত বাবা বা মায়ের জন্মনিবন্ধন নম্বর না থাকলে এবং আপনার জন্ম ০১/০১/২০০১ এর পরে হলে তাঁর নাম সংশোধনে মৃত্যুর প্রমাণ দিন।','https://www.bdris.gov.bd/br/correction']],
 'team-sami-janun-id-002':[['For education corrections, provide an attested copy of the highest qualification certificate.','শিক্ষাগত যোগ্যতা সংশোধনে সর্বোচ্চ শিক্ষাগত সনদের সত্যায়িত কপি দিন।','https://services.nidw.gov.bd/nid-pub/faq?tab=faq-correction'],['For passport, TIN or driving licence number changes, an attested copy of that document may be required.','পাসপোর্ট, টিআইএন বা ড্রাইভিং লাইসেন্স নম্বর বদলাতে সংশ্লিষ্ট নথির সত্যায়িত কপি লাগতে পারে।','https://services.nidw.gov.bd/nid-pub/faq?tab=faq-correction']]
};
for(const [en,bn] of Object.values(supplement).flat())messages.set(en,bn);
export const bangla = (s: string) => (messages.get(s) ?? s)
  .replace(/\b(VAT|RPO|DCR|TCB|VWB)\b/g,key=>({VAT:'ভ্যাট',RPO:'আঞ্চলিক পাসপোর্ট অফিস',DCR:'ডিসিআর',TCB:'টিসিবি',VWB:'ভিডব্লিউবি'}[key]||key))
  .replace(/স্বাধীন পর্যালোচনা বাকি|পর্যালোচনা বাকি|গবেষণার অবস্থা|গবেষণার রেকর্ড|মাস্টার তালিকা|ডিরেক্টরি তৈরি|baseline|source card|\S*\.docx/gi,'মূল উৎসে মিলিয়ে নিন')
  .replace(/working days?/gi,'কর্মদিবস').replace(/published standard/gi,'প্রকাশিত মান অনুযায়ী')
  .replace(/প্রি[ -]?পাইলটিং|প্রি[ -]?পাইলট/g,'প্রথম ধাপ')
  .replace(/User ID/gi,'ব্যবহারকারী আইডি').replace(/Application ID/gi,'আবেদন আইডি')
  .replace(/\btable\b/gi,'তালিকা').replace(/\bUSD\b/g,'মার্কিন ডলার')
  .replace(/Illustrative chart[^\n]*?\.docx/gi,'সরকারি নির্দেশনা')
  .replace(/Application Summary/g,'আবেদনের সারসংক্ষেপ')
  .replace(/Deadline was blank[^.]*\.?/gi,'সর্বশেষ বিজ্ঞপ্তিতে সময়সীমা দেখুন।')
  .replace(/DIP \/ MoFA \/ relevant authority/gi,'ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর বা সংশ্লিষ্ট দপ্তর')
  .replace(/Super[ -]?Express/gi,'অতি জরুরি').replace(/\bRegular\b/g,'সাধারণ').replace(/\bExpress\b/g,'জরুরি')
  .replace(/(\d{4})-(\d{2})-(\d{2})/g,'$3/$2/$1').replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[+d]);
export const latinDigits = (s: string) =>
  s.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x9e6));
export function pastDeadline(value: string | null, now = Date.now()) {
  let date = value?.trim().match(/^(\d{4}-\d\d-\d\d)(?:\s|$)/)?.[1];
  // Do not mistake previous-cycle dates or relative application periods for closing dates.
  if (!date && value && !/পরে ঘোষণা|আগের চক্র/.test(value)) {
    const months = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"].map(x=>x.normalize());
    const matches = [...latinDigits(value).normalize().matchAll(/([0-9]{1,2}) +([^ ]+) +(20[0-9]{2})/g)];
    const last=matches.at(-1);
    if(last && months.includes(last[2]) && +last[1]>0 && +last[1]<=31)
      date=[last[3],String(1+months.indexOf(last[2])).padStart(2,"0"),last[1].padStart(2,"0")].join("-");
  }
  return !!date && date < new Date(now + 21600000).toISOString().slice(0, 10);
}
export function citizenCopy(s: DemoService): DemoService {
  const expired = pastDeadline(s.deadline);
  const hint = [...s.steps,...s.eligibility].map(bangla).find(line=>
    line.length<=190 && /[ঀ-৿]/.test(line) && !/যাচাই করা হয়নি|https?:|আবেদন চলছে/.test(line));
  const description=s.description_bn.startsWith("টিমের সংগৃহীত") && hint
    ? hint : bangla(s.description_bn);
  return {
    ...s,
    name_bn: expired
      ? bangla(s.name_bn).replace(/[:：]?\s*আবেদন চলছে$/, "")
      : bangla(s.name_bn),
    name_en: expired ? s.name_en.replace(/\s*\(Open\)$/i, "") : s.name_en,
    description_bn: description,
    documents:[...new Set(s.documents.map(x=>x.trim()).filter(Boolean))],
    ...(supplement[s.slug]?{documents:[...new Set([...supplement[s.slug].map(x=>x[0]),...s.documents].map(x=>x.trim()).filter(Boolean))],sources:s.sources.some(x=>x.url===supplement[s.slug][0][2])?s.sources:[...s.sources,{id:s.slug+'-doc',title:'Correction documents',title_bn:'সংশোধনের কাগজপত্র',url:supplement[s.slug][0][2],checked_at:'2026-12-13'}]}:{}),
    ...(s.document_update
      ? {
          document_update: {
            ...s.document_update,
            facts_bn: s.document_update.facts_bn.map(bangla),
          },
        }
      : {}),
  };
}
const labels: Record<string, [string, string]> = {
  citizenship: ["Citizenship certificate", "নাগরিক সনদ"],
  heir_certificate: ["Heir certificate", "ওয়ারিশ সনদ"],
  death_attestation: ["Death attestation", "মৃত্যুর প্রত্যয়ন"],
  duplicate_holding_bill_bdt: ["Duplicate holding bill", "হোল্ডিং বিলের অনুলিপি"],
  form_p_bdt: ["Form P", "পি ফরম"],
  assessment_fee: ["Assessment fee", "মূল্যায়ন ফি"],
  application_form_bdt: ["Application form", "আবেদন ফরম"],
  basis_bn: ["Fee basis", "ফি নির্ধারণের নিয়ম"],
  total_bdt: ["Total", "মোট"],
  form_bdt: ["Form", "ফরম"],
  approval_fee_bn: ["Approval", "অনুমোদন"],
  service_bdt: ["Service fee", "সেবা ফি"],
  registration_within_45_days: ["Within 45 days", "৪৫ দিনের মধ্যে নিবন্ধন"],
  registration_after_45_days_through_5_years: [
    "After 45 days, up to 5 years",
    "৪৫ দিনের পর থেকে ৫ বছর পর্যন্ত",
  ],
  registration_after_5_years: ["After 5 years", "৫ বছরের পরে"],
  date_of_birth_correction_application: [
    "Date of birth correction",
    "জন্মতারিখ সংশোধন",
  ],
  other_information_correction_application: [
    "Other correction",
    "অন্য তথ্য সংশোধন",
  ],
  bilingual_original_after_correction: [
    "Bilingual original after correction",
    "সংশোধনের পর মূল দ্বিভাষিক সনদ",
  ],
  duplicate_bilingual_certificate: [
    "Bilingual duplicate",
    "দ্বিভাষিক সনদের অনুলিপি",
  ],
};
export function feeText(raw: string, bn: boolean) {
  const missing = bn ? "মূল উৎসে নিশ্চিত করুন" : "Check the original source";
  if (!raw.trim().startsWith("{")) return bn ? bangla(raw) : raw;
  try {
    return (
      Object.entries(JSON.parse(raw))
        .filter(([k]) => k !== "currency")
        .map(([k, v]) => {
          const name = labels[k]?.[bn ? 1 : 0] ?? k.replaceAll("_", " ");
          const amount =
            typeof v === "number"
              ? (bn ? "৳" : "Tk ") + v.toLocaleString(bn ? "bn-BD" : "en-GB")
              : typeof v === "string"
                ? v
                : missing;
          return name + " — " + amount;
        })
        .join("\n") || missing
    );
  } catch {
    return missing;
  }
}
