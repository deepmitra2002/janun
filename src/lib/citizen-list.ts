// Keep imported research rows and their IDs available to the team and to old links.
// Retain the education copy at its old URL. List the DSS welfare guide once.
const internal=new Set(['team-tammam-sch-006','national-service-directory','ministry-directorate-directory','team-tammam-job-007','team-tammam-job-011']);
export const citizenService=({slug}:{slug:string})=>!internal.has(slug);

const references=new Set([
 "team-sami-janun-nid-011",
 "team-tammam-edu-010",
 "team-tammam-sch-008",
 "team-tammam-sch-009",
 "team-tammam-job-006",
 "team-tammam-job-012",
 "land-mutation-fees",
 "land-mutation-review-fees",
 "land-record-online-copy-fee",
 "land-record-certified-copy-fee",
 "mouza-map-copy-fee",
 "khatian-correction-application-fee",
 "patuakhali-municipal-services",
 "birth-death-published-fee-schedule",
 "local-government-national-directories",
 "patuakhali-ward-office-directory",
 "pgcl-restricted-gas-categories",
 "passport-fees-payment",
 "national-application-portals",
 "emergency-disaster-directory",
 "public-diploma-revised-fees-2026",
 "brac-academic-merit-scholarship",
 "nid-service-portal",
 "nid-information-help",
 "name-change-document-routing",
 "land-acquisition-contingency-policy-2026"
]);
export function actionableService(s:Partial<import('./api').Detail>&{slug:string}){
 if(!citizenService(s)||references.has(s.slug)||/directory|directories|master.list|fee calculator|internal rout|ডিরেক্টরি|মাস্টার তালিকা|সঠিক রুট|পোর্টালের তালিকা|ফি হিসাব|merit policy/i.test([s.slug,s.name_bn,s.name_en].join(' ')))return false;
 return !('steps' in s||'eligibility' in s||'documents' in s)||[s.steps,s.documents,s.eligibility].some(list=>list?.some(x=>x.trim()));
}
