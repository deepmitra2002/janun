// Reference material for records where the imported portal is explicitly unverified.
// These are contextual sources only. They do not certify a workflow or an open intake.
export const relatedReferences: Record<string, [string, string, string]> = {
  "team-tammam-sch-006": [
    "https://dss.gov.bd/pages/static-pages/6922dbbc933eb65569e0c2ce",
    "DSS · Disability education stipends",
    "সমাজসেবা অধিদপ্তর · প্রতিবন্ধী শিক্ষার্থীদের উপবৃত্তি",
  ],
  "team-tammam-sch-009": [
    "https://pmeat.gov.bd/pages/static-pages/6922ddc1933eb65569e161eb",
    "Education Assistance Trust · Undergraduate stipend notices",
    "শিক্ষা সহায়তা ট্রাস্ট · স্নাতক পর্যায়ের উপবৃত্তির বিজ্ঞপ্তি",
  ],
  "team-tammam-job-006": [
    "https://bpsc.gov.bd/pages/laws",
    "Public Service Commission · BCS rules",
    "সরকারি কর্ম কমিশন · বিসিএসের বিধিমালা",
  ],
  "team-tammam-job-008": [
    "https://bmet.gov.bd/pages/notices/6922f170dbfbab28ce0d459b",
    "BMET · Archived technical training notice",
    "বিএমইটি · কারিগরি প্রশিক্ষণের পুরোনো বিজ্ঞপ্তি",
  ],
  "team-tammam-job-010": [
    "https://www.dpp.gov.bd/upload_file/gazettes/47651_98141.pdf#page=17",
    "Bangladesh Gazette · Apprenticeship policy (PDF)",
    "বাংলাদেশ গেজেট · শিক্ষানবিশি নীতি (পিডিএফ)",
  ],
};
export function portalLink(raw: string) {
  const first = raw.trim().split(/\s+(?=\(|;)/)[0];
  try {
    const url = new URL(first);
    return /^https?:$/.test(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
