// Alias normalizer copied from src/lib/service-search.ts. Ranking adapted from src/lib/demo.ts ranked().
import type { Service } from "./catalogue.ts";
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
const words = (s: string) =>
  new Set(normalizeServiceQuery(s).split(" ").filter(Boolean));
function focus(q: string) {
  if (/\btcb\b/.test(q)) return "tcb-smart-family-card";
  if (/krishok|farmer|কৃষক/.test(q)) return "krishok-card";
  if (/family card|ফ্যামিলি/.test(q)) return "family-card";
  if (/mutation/.test(q)) return "e-mutation-application";
  if (/birth/.test(q)) {
    if (/fees?|ফি|খরচ/.test(q)) return "birth-death-published-fee-schedule";
    if (/verify|verification|যাচাই/.test(q)) return "team-sami-janun-cr-004";
    return /correction/.test(q)
      ? "team-sami-janun-cr-002"
      : "team-sami-janun-cr-001";
  }
  if (/passport/.test(q) && !/renew|reissue|lost/.test(q))
    return "team-nafiew-janun-pass-001";
  if (/\bnid\b/.test(q) && !/new|lost/.test(q)) return "team-sami-janun-id-002";
}
export function search(
  rows: Service[],
  query: string,
  category?: string,
  limit = 5,
) {
  const tokens = words(query),
    preferred = focus(normalizeServiceQuery(query));
  return rows
    .filter((r) => !category || r.category === category)
    .map((r) => {
      const title = words([r.name_bn, r.name_en, r.slug].join(" "));
      const body = words(
        [
          r.description_en,
          r.description_bn,
          r.fees,
          ...r.documents,
          ...r.steps,
        ].join(" "),
      );
      let score = r.slug === preferred ? 100 : 0;
      for (const term of tokens)
        score += title.has(term) ? 20 : body.has(term) ? 1 : 0;
      return { score, r };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.r.slug.localeCompare(b.r.slug))
    .slice(0, limit)
    .map((x) => x.r);
}
function distance(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    const next = [i + 1];
    for (let j = 0; j < b.length; j++)
      next.push(
        Math.min(prev[j + 1] + 1, next[j] + 1, prev[j] + Number(a[i] !== b[j])),
      );
    prev = next;
  }
  return prev[b.length];
}
export function closest(rows: Service[], slug: string) {
  return rows
    .map((r) => ({ slug: r.slug, n: distance(slug, r.slug) }))
    .sort((a, b) => a.n - b.n)
    .slice(0, 3)
    .map((x) => x.slug);
}

// A restricted vocabulary keeps search a topic picker instead of a free-text
// channel for personal details. Unknown terms are rejected without echoing them.
export function topicFilter(names: string[]) {
  const extra =
    "how much does a an the is are cost costs price charges official new renewal renew lost for in bangladesh apply application need documents required steps eligibility fee fees express regular super urgent normal delivery online help proof what do i get where can to family farmers card smart krishok nid passport correction mutation birth registration tcb land verify koto taka lagbe lage korte kibhabe ki kivabe total pete ফি কত টাকা লাগে লাগবে করতে কিভাবে কী কাগজপত্র আবেদন খরচ জরুরি সাধারণ নতুন";
  const allowed = words([...names, extra].join(" "));
  return (q: string) => {
    const parts = [...words(q)];
    return parts.length > 0 && parts.every((t) => allowed.has(t));
  };
}
