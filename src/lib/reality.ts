const birthApplications = [
  "birth-death-published-fee-schedule",
  "birth-death-national-registration",
  "team-sami-janun-cr-001",
];
export const groups = {
  birth: [
    "birth-death-published-fee-schedule",
    "birth-death-national-registration",
    "team-sami-janun-cr-002",
  ],
  birthDate: [
    "birth-death-published-fee-schedule",
    "birth-death-national-registration",
    "team-sami-janun-cr-002",
  ],
  birthEarly: birthApplications,
  birthLate: [...birthApplications, "team-sami-janun-cr-009"],
  birthOlder: [...birthApplications, "team-sami-janun-cr-009"],
  passport: [
    "team-nafiew-janun-pass-001",
    "passport-fees-payment",
    "passport-enrolment",
  ],
  correction: [
    "team-sami-janun-id-002",
    "nid-service-portal",
    "nid-information-help",
  ],
  newNid: [
    "team-sami-janun-id-001",
    "nid-service-portal",
    "nid-information-help",
  ],
};
export function cases(slug: string) {
  if (
    /^(?:team-deep-hsf-(?:00[1-48]|006|007|014|017)|team-tammam-sch-00[1-9]|brac-academic-merit-scholarship|e-mutation-application|land-mutation-fees)$/.test(
      slug,
    )
  )
    return [slug];
  return Object.keys(groups).filter((k) =>
    groups[k as keyof typeof groups].includes(slug),
  );
}
export const areas = ["savar", "dhaka-city", "other"] as const;
export const monthNow = () =>
  new Date(Date.now() + 21600000).toISOString().slice(0, 7);
export type Entry = {
  amount: number;
  days: number;
  documents: string[];
  createdAt: string;
  isDemo: boolean;
  is_demo?: boolean;
  status?: string;
  month?:string;
};
export function summarize(rows: Entry[], fee: number | null, now = Date.now()) {
  const current=new Date(now+21600000).toISOString().slice(0,7);
  rows=rows.filter(row=>(!row.month||row.month<=current)&&!row.isDemo&&!row.is_demo&&(!row.status||row.status==="visible"));
  const recent = rows.filter(
    (r) => Date.parse(r.createdAt) >= now - 90 * 86400000,
  );
  const all = recent.length < 5 && rows.length > recent.length;
  const list = all ? rows : recent,
    n = list.length;
  if (n < 5) return { n, all, stats: null };
  const metric = (key: "days" | "amount") => {
    const v = list.map((r) => r[key]).sort((a, b) => a - b);
    return {
      median: (v[Math.floor((n - 1) / 2)] + v[Math.floor(n / 2)]) / 2,
      low: v[Math.floor(n * 0.25)],
      high: v[Math.ceil(n * 0.75) - 1],
    };
  };
  const freq = new Map<string, number>();
  for (const row of list)
    for (const d of new Set(row.documents)) freq.set(d, (freq.get(d) || 0) + 1);
  const unusual = list.filter((r) => fee !== null && r.amount > fee * 2);
  return {
    n,
    all,
    stats: {
      amount: metric("amount"),
      days: metric("days"),
      common: [...freq]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([d]) => d),
      count: unusual.length,
      max: unusual.reduce((m, r) => Math.max(m, r.amount), 0),
    },
  };
}
