import snapshot from "../../public/demo-data.json" with { type: "json" };
import guides from "./public-guides.json" with { type: "json" };

export const app = "https://janun-citizen.janun.workers.dev";
export const missing = "not collected/verified yet";
export const policy =
  "Catalogue evidence only. Source confirmation does not mean human verification. Check scope, date and current terms with the issuing office.";
const hidden = new Set([
  "team-tammam-sch-006",
  "national-service-directory",
  "ministry-directorate-directory",
  "team-tammam-job-007",
  "team-tammam-job-011",
]);
type Row = Record<string, unknown>;
const object = (v: unknown): v is Row =>
  !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown) =>
  typeof v === "string" && v.trim() ? v.trim() : missing;
const list = (v: unknown): string[] =>
  Array.isArray(v)
    ? v.filter((s): s is string => typeof s === "string" && !!s.trim())
    : [];
function link(value: unknown) {
  try {
    const u = new URL(text(value));
    if (
      /^https?:$/.test(u.protocol) &&
      !u.username &&
      !u.password &&
      !/[?&](?:token|password|key|api_key|secret)=/i.test(u.search)
    )
      return u.href;
  } catch {}
  return missing;
}
function sources(row: Row) {
  return (Array.isArray(row.sources) ? row.sources : [])
    .filter(object)
    .map((s) => ({
      title: text(s.title),
      agency: /team research|গবেষণা/i.test(text(s.agency))
        ? missing
        : text(s.agency),
      url: link(s.url),
      checked_at: text(s.checked_at || s.last_checked || s.verified_at),
      publication_date: text(s.publication_date),
      review_status: text(s.review_status || s.verification_status),
    }))
    .filter((s) => s.url !== missing);
}
const fields = (v: unknown) => (list(v).length ? list(v) : [missing]);
function project(r: Row) {
  const refs = sources(r);
  return {
    slug: text(r.slug),
    name_bn: text(r.name_bn),
    name_en: text(r.name_en),
    category: text(r.category),
    description_bn: /^টিমের সংগৃহীত/.test(text(r.description_bn))
      ? missing
      : text(r.description_bn),
    description_en: /^Collected team research/i.test(text(r.description_en))
      ? missing
      : text(r.description_en),
    documents: fields(r.documents),
    steps: fields(r.steps),
    eligibility: fields(r.eligibility),
    fees: text(r.fees),
    processing_time: text(r.processing_time),
    deadline: text(r.deadline),
    official_url: link(r.official_url),
    janun_url: app + "/services/" + r.slug,
    verification_status: text(r.verification_status),
    source_confirmed_at: text(r.source_confirmed_at),
    last_verified_at: text(r.last_verified_at),
    scope: text(r.scope),
    conflicts: fields(r.conflicts),
    limitations: policy,
    sources: refs,
    source_urls: refs.length ? refs.map((x) => x.url) : [missing],
  };
}
export type Service = ReturnType<typeof project>;
const base = snapshot.services.filter((r) => !hidden.has(r.slug));
export const categorySlugs = snapshot.categories.map((c) => c.slug);
export const topicNames = [...base, ...guides].map(
  (r) => r.name_bn + " " + r.name_en,
);
const allowed = new Map([...base, ...guides].map((r) => [r.slug, r.category]));
function servicesMissing(map: Map<string, Service>) {
  return [...map.values()].some(
    (s) => s.name_bn === missing || s.name_en === missing || !s.sources.length,
  );
}
export function catalogue(raw: unknown) {
  if (!object(raw) || !Array.isArray(raw.services))
    throw Error("Invalid catalogue");
  // Only reviewed public slugs and fields. Never spread a source object.
  const map = new Map<string, Service>();
  for (const item of [...guides, ...raw.services]) {
    if (
      !object(item) ||
      typeof item.slug !== "string" ||
      !allowed.has(item.slug)
    )
      continue;
    if (
      allowed.get(item.slug) !== item.category ||
      !item.name_en ||
      !item.name_bn ||
      !Array.isArray(item.sources) ||
      /private|research|draft|admin/i.test(text(item.status))
    )
      throw Error("Invalid row");
    map.set(item.slug, project(item));
  }
  if (map.size !== allowed.size || servicesMissing(map))
    throw Error("Incomplete public snapshot");
  // Include the public fee schedule beside the passport application references.
  const passport = map.get("team-nafiew-janun-pass-001");
  const schedule = map
    .get("passport-fees-payment")
    ?.sources.find((s) =>
      s.url.includes("epassport.gov.bd/instructions/passport-fees"),
    );
  if (passport && schedule && !passport.source_urls.includes(schedule.url)) {
    passport.sources.unshift(schedule);
    passport.source_urls.unshift(schedule.url);
  }
  const services = [...map.values()];
  const categories = snapshot.categories.map(({ slug, name_bn, name_en }) => ({
    slug,
    name_bn,
    name_en,
    count: services.filter((s) => s.category === slug).length,
  }));
  return { services, categories, map };
}
export type Catalogue = ReturnType<typeof catalogue>;
let cache:
  { data: Catalogue; source: "live" | "bundled"; until: number } | undefined;
export async function load() {
  if (cache && cache.until > Date.now()) return cache;
  const until = Date.now() + 3600000;
  try {
    const res = await fetch(app + "/demo-data.json", {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; JanunMCP/1.0)",
        Accept: "application/json",
      },
      redirect: "error",
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok || Number(res.headers.get("content-length")) > 6000000)
      throw Error();
    cache = { data: catalogue(await res.json()), source: "live", until };
  } catch {
    cache = {
      data: catalogue(snapshot),
      source: "bundled",
      until: Date.now() + 60000,
    };
  }
  return cache;
}
