// Conservative, explicit aliases. Unknown spellings never create invented services.
export function normalizeServiceQuery(query: string) {
  let value = query
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘']/g, " ")
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim();
  value = value
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x9e6))
    .replace(
      /জন্ম\s*(?:নিবন্ধনপত্র|নিবন্ধন|সনদ)|(?:jonmo|jonma|janma|jonme|jonm[oau])\s*(?:nibondhon|nibondhan|nibondon|nibondan|nibandhan|sonod)/gu,
      " birth registration জন্ম নিবন্ধন ",
    )
    .replace(
      /ভোটার\s*(?:আইডি|কার্ড)|এন\s*আই\s*ডি|জাতীয় পরিচয়পত্র|\b(?:voter|votar|voterer)\s*(?:id|card)\b/gu,
      " nid ",
    )
    .replace(
      /\b(?:songsodhon|songsodhan|shongshodhon|songshodhon|sonsodhon|shonsodhon|sangsodhon|correction)\b|সংশোধন/gu,
      " correction সংশোধন ",
    )
    .replace(
      /\b(?:boyosko|boyoshko|boyoska)\s*(?:vata|bhata)\b/gu,
      " old age allowance বয়স্ক ভাতা ",
    )
    .replace(
      /\b(?:driving|draiving)\s*(?:license|licence|laisens)\b/gu,
      " driving licence ড্রাইভিং লাইসেন্স ",
    )
    .replace(/\b(?:jomi|vumi|bhumi)\b/gu, " land ভূমি ")
    .replace(/\b(?:notun|natun|new)\b/gu, " new নতুন ")
    .replace(/\b(?:police clearance|pcc)\b/gu, " police clearance পিসিসি ");
  const aliases: [RegExp, string][] = [
    [/(^|\s)(?:টিসিবি|টি\s+সি\s+বি|t\s+c\s+b)(?=\s|$)/gu, "$1tcb"],
    [
      /(^|\s)(?:familycard|femili(?:\s+card)?|ফেমিলি|ফ্যামিলিকার্ড)(?=\s|$)/gu,
      "$1family card ফ্যামিলি",
    ],
    [
      /(^|\s)(?:krishok(?:card)?|krishak(?:card)?|krishi(?:\s+card)?|কৃষককার্ড|কৃষিকার্ড|কৃষি\s+কার্ড)(?=\s|$)/gu,
      "$1farmers krishok কৃষক",
    ],
    [
      /(^|\s)(?:pasport|passport|passpot|পাসপোর্ট|পাসপোট|পাসপোর্ট)(?=\s|$)/gu,
      "$1passport পাসপোর্ট",
    ],
    [/(^|\s)(?:jonmo|jonma|জন্ম)(?=\s|$)/gu, "$1birth জন্ম"],
    [/(^|\s)(?:nibondhon|nibandhan|নিবন্ধন)(?=\s|$)/gu, "$1registration নিবন্ধন"],
    [
      /(^|\s)(?:namjari|namjary|namzari|নামজারি|নামজারী|নাম জারি)(?=\s|$)/gu,
      "$1mutation নামজারি",
    ],
    [/(^|\s)(?:khotian|khatian|খতিয়ান)(?=\s|$)/gu, "$1khatian খতিয়ান"],
    [/(^|\s)(?:nid|এনআইডি)(?=\s|$)/gu, "$1nid এনআইডি"],
  ];
  for (const [pattern, replacement] of aliases)
    value = value.replace(pattern, replacement);
  return value.normalize("NFKC").replace(/\s+/g, " ").trim();
}
// Prefer the matching workflow when a query identifies both a record and an action.
export function workflowSlug(q: string) {
  if(isPassportFee(q))return "team-nafiew-janun-pass-001";
  const s = normalizeServiceQuery(q);
  if (/^(passport|pasport|passpot|পাসপোর্ট)( fee| fees| ফি)?$/i.test(q.normalize("NFC").trim()))return "team-nafiew-janun-pass-001";
  if (/old age allowance|বয়স্ক ভাতা/u.test(s))return "team-deep-hsf-001";
  if (/bidhoba (bhata|vata)|বিধবা ভাতা/i.test(q))return "team-deep-hsf-002";
  if (/^(nid|এনআইডি)$/i.test(q.trim()))return "team-sami-janun-id-002";
  if (/^nid card$/i.test(q.trim()))return "team-sami-janun-id-001";
  if (/birth|জন্ম/u.test(s) && !s.includes("nid")) {
    if (/correction|সংশোধন/u.test(s)) return "team-sami-janun-cr-002";
    if (/verify|verification|যাচাই/u.test(s)) return "team-sami-janun-cr-004";
    if (/fees?|ফি|খরচ/u.test(s)) return "birth-death-published-fee-schedule";
  }
  if (s.includes("nid") && /correction|সংশোধন/u.test(s))
    return "team-sami-janun-id-002";
  if (/নামজারি|mutation/u.test(s) && !/(fee|ফি|খরচ|review|রিভিউ)/u.test(s))
    return "e-mutation-application";
  if (/^(?:ড্রাইভিং লাইসেন্স|driving licence ড্রাইভিং লাইসেন্স)$/u.test(s))
    return "team-nafiew-janun-tr-dl-001";
  return "";
}
const stop = new Set(
  "how do i a an the is what to for of my me about explain please get can where and ki korte lage lagbe korbo কী কি লাগে করতে কিভাবে কীভাবে চাই সম্পর্কে জানতে জন্য আমি আমার আছে কত".split(
    " ",
  ),
);
export const serviceTerms = (q: string) => [
  ...new Set(
    normalizeServiceQuery(q)
      .split(" ")
      .filter((t) => t.length > 1 && !stop.has(t)),
  ),
];
export function namedCardSlug(query: string) {
  const q = normalizeServiceQuery(query);
  if (/(^|\s)tcb(?=\s|$)/.test(q)) return "tcb-smart-family-card";
  if (/(^|\s)(farmers?|krishok|কৃষক)(?=\s|$)/u.test(q)) return "krishok-card";
  if (/(^|\s)(family|ফ্যামিলি)(?=\s|$)/u.test(q)) return "family-card";
  return null;
}

export function matchServices<T extends {slug:string;name_bn:string;name_en:string}>(rows:T[],query:string){
 if(!query.trim())return rows;
 const tokens=serviceTerms(query),target=namedCardSlug(query)||workflowSlug(query);
 return rows.map(row=>{
  const name=normalizeServiceQuery(row.name_bn+' '+row.name_en);
  return {row,score:row.slug===target?10000:tokens.filter(x=>name.includes(x)).length};
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score).map(x=>x.row);
}

export function isPassportFee(query:string){
 const q=query.normalize('NFC').toLowerCase();
 return /পাসপোর্ট|\b(?:e[- ]?)?pas+port\b/.test(q)&&/ফি|টাকা|খরচ|\b(?:fees?|cost|price|taka|khoroch)\b/.test(q)
 && !/renew|lost|correction|reissue|police|জিডি|সংশোধন|পুনরায়|পুলিশ|নবায়ন|নবায়ন|হারানো|সংশোধন|express|urgent|জরুরি|বিদেশ|abroad|mission|মিশন|চাকরি|job|visa|ভিসা|[0-9০-৯]/.test(q);
}
