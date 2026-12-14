"use client";
import { useVisits, saveDemo } from "./report-store";
import { CostBadge } from "./report-badge";
import {
  comparison,
  flag,
  mismatch,
  publicVisit,
  lastYear,
  namePattern,
  storyPattern,
} from "@/lib/report-policy";
import { englishDocument } from "@/lib/visit-copy";
import {
  documentKeys,
  offices,
  disclosure,
  costLabels,
} from "@/lib/report-examples";
import { feeTier, rcName } from "@/lib/special";
import { median, prefix, docNames } from "@/lib/report-examples";
const params = () =>
  new URLSearchParams(
    typeof window === "undefined" ? "" : window.location.search,
  );
import { DemoMode, RealityExamples } from "./report-demos";
import { useContext, useRef } from "react";
import { forCell } from "@/lib/report-examples";
function syncCell(
  title: string,
  service: string,
  area: string,
  location: string,
  n?: number,
  count = 0,
) {
  const target = window.name === "janun-device" ? window.parent : window;
  const id = requestAnimationFrame(() =>
    target.postMessage(
      { type: "janun-cell", title, location, n, service, area, count },
      window.location.origin,
    ),
  );
  return () => cancelAnimationFrame(id);
}
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { Printer, UsersRound } from "lucide-react";
import { bangla, latinDigits } from "@/lib/citizen-text";
import { areas, cases, monthNow } from "@/lib/reality";
import type { Result } from "@/app/api/reality/route";
import { useLanguage } from "./language";
import "./reality.css";

type Props = { slug: string; name: string; standalone?: boolean };
export function Reality({ slug, name, standalone }: Props) {
  const demoMode = useContext(DemoMode);
  const [inline,previewHere]=useState(false);
  const options = cases(slug);
  const [service, set] = useState(
    () => options.find((x) => x === params().get("service")) || options[0],
  );
  const [area, choose] = useState<string>(
    () =>
      areas.find((x) => x === params().get("area")) ||
      (demoMode && options[0] === "birth" && params().get("demo") === "savar"
        ? "savar"
        : ""),
  );
  const { bn } = useLanguage(),
    t = (en: string, b: string) => (bn ? b : en);
  function changeCell(task: string, place: string) {
    const url = new URL(window.location.href);
    url.searchParams.delete("demo");
    url.searchParams.set("service", task);
    if (place) url.searchParams.set("area", place);
    else url.searchParams.delete("area");
    history.replaceState(history.state, "", url);
    set(task);
    choose(place);
  }
  useEffect(() => {
    if (demoMode && !area && service)
      return syncCell(name, service, area, bn ? "এলাকা বাছুন" : "Choose area");
  }, [area, name, bn, service, demoMode]);
  if (!options.length) return null;
  const labels: Record<string, string> = {
    birth: t(
      "Birth record · name or other non-DOB correction",
      "জন্মনিবন্ধন · নাম বা জন্মতারিখ ছাড়া অন্য তথ্য সংশোধন",
    ),
    birthDate: t("Date of birth correction", "জন্মতারিখ সংশোধন"),
    birthEarly: t(
      "New registration within 45 days",
      "নতুন নিবন্ধন · ৪৫ দিনের মধ্যে",
    ),
    birthLate: t(
      "After 45 days up to 5 years",
      "নিবন্ধন · ৪৫ দিনের পর থেকে ৫ বছর পর্যন্ত",
    ),
    birthOlder: t("After 5 years", "নিবন্ধন · ৫ বছরের পরে"),
    passport: t(
      "Domestic e-passport · regular, 48 pages, 5 years",
      "দেশে ই-পাসপোর্ট · সাধারণ, ৪৮ পৃষ্ঠা, ৫ বছর",
    ),
    correction: t(
      "NID · printed information correction incl. VAT",
      "এনআইডি · কার্ডের তথ্য সংশোধন, ভ্যাটসহ",
    ),
    newNid: t("New NID", "নতুন এনআইডি"),
  };
  const names = [
    t("Savar, Dhaka", "সাভার, ঢাকা"),
    t("Dhaka city", "ঢাকা শহর"),
    t("Other areas combined", "অন্যান্য এলাকা একত্রে"),
  ];
  const title = labels[service] || name;
  return (
    <section className="panel rc" id="reality-check">
      <h2>
        <UsersRound aria-hidden />
        {standalone
          ? t("Compare your visit", "অভিজ্ঞতা মিলিয়ে দেখুন")
          : rcName(bn)}
      </h2>
      {options.length > 1 ? (
        <label>
          {t("Select the exact service", "কোন কাজটি করেছেন বা করতে চান?")} *
          <select
            aria-label={t("Service", "সেবার ধরন")}
            value={service}
            onChange={(e) => changeCell(e.target.value, area)}
          >
            {options.map((o) => (
              <option key={o} value={o}>
                {labels[o]}
              </option>
            ))}
          </select>
          <strong>{title}</strong>
        </label>
      ) : (
        <strong>{title}</strong>
      )}
      <label>
        {t("Office area", "অফিসের এলাকা")} *
        <select
          value={area}
          onChange={(e) => changeCell(service, e.target.value)}
        >
          <option value="">{t("Choose your area", "আপনার এলাকা বাছুন")}</option>
          {areas.map((a, i) => (
            <option key={a} value={a}>
              {names[i]}
            </option>
          ))}
        </select>
      </label>
      {!area && (
        <>
          <button disabled className="button dark">
            {t(
              "Share your experience - 30 seconds",
              "আপনার অভিজ্ঞতা জানান - ৩০ সেকেন্ড",
            )}
          </button>
          <p>{t("Choose the office area first.", "আগে অফিসের এলাকা বাছুন।")}</p>
        </>
      )}
      {!demoMode && forCell(service, "savar").length > 0 && (
        <button
          className="button outline"
          onClick={() => {
            changeCell(service, area || "savar");
            previewHere(!inline);
          }}
        >
          {inline?t("Back to real reports","আসল প্রতিবেদনে ফিরুন"):t("See demo experiences", "ডেমো অভিজ্ঞতা দেখুন")}
        </button>
      )}
      {area && (
        <DemoMode.Provider value={demoMode||inline}>
        <Report inline={inline} returnToReal={()=>previewHere(false)}
          key={service + area + String(demoMode||inline)}
          {...{
            service,
            area,
            name,
            slug,
            title,
            location: names[areas.findIndex((a) => a === area)],
          }}
        /></DemoMode.Provider>
      )}
    </section>
  );
}
function Report({inline,returnToReal,
  service,
  area,
  name,
  slug,
  title,
  location,
}: Props & {inline:boolean;returnToReal:()=>void; service: string; area: string; title: string; location: string }) {
  const { bn } = useLanguage(),
    t = (en: string, b: string) => (bn ? b : en);
  const [result, show] = useState<Result>(),
    [retry, reload] = useState(0),
    [error, fail] = useState(false);
  const demoMode = useContext(DemoMode);
  const action = inline?null:
    params().get("action") === "preview" && !demoMode
      ? null
      : params().get("action");
  const key = "janun-report-" + service + "-" + area;
  const [receipt, setReceipt] = useState(() => {
    try {
      return demoMode ? "" : sessionStorage.getItem(key + "-receipt") || "";
    } catch {
      return "";
    }
  });
  const [status, setStatus] = useState("pending");
  const done = !!receipt && status === "pending";
  const [open, toggle] = useState(
      !receipt && (action === "report" || action === "preview"),
    ),
    [busy, wait] = useState(false),
    [more, expand] = useState(false);
  const [errors, validate] = useState<Record<string, string>>({});
  const { current: rows } = useVisits(service, area);
  useEffect(() => {
    if (demoMode)
      return syncCell(
        title,
        service,
        area,
        location,
        result?.real.n,
        rows.length,
      );
  }, [title, service, area, location, result, demoMode, rows.length]);
  const example = forCell(service, area)[0];
  const preview = demoMode && action === "preview" && !!example;
  const [month, setMonth] = useState(monthNow);
  const [anonymous, hideName] = useState(false);
  const [estimate, estimateCost] = useState<{
    amount?: number;
    cost?: number[];
  }>({
    amount: preview ? example.amount : undefined,
    cost: preview ? example.cost : undefined,
  });
  const [override, setOverride] = useState<ReturnType<typeof comparison>>();
  const sheet = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const attempted = useRef(false);
  const firstLoad = useRef(true);
  const [printName,setPrintName]=useState("");
  const printPreview=useRef<HTMLDialogElement>(null);
  const [notice, tell] = useState("");
  const [card, setCard] = useState(action === "card");
  useEffect(() => {
    if (!result || !firstLoad.current) return;
    firstLoad.current = false;
    const target = receipt
      ? ".rc-receipt"
      : action === "card"
        ? ".rc-card"
        : action === "preview" || action === "report"
          ? ".rc form"
          : (demoMode && params().has("area")) ||
              params().get("demo") === "savar"
            ? ".rc-figures"
            : window.location.hash === "#experience"
              ? "#experience"
              : "";
    if (target)
      requestAnimationFrame(() =>
        document.querySelector(target)?.scrollIntoView?.({ block: "start" }),
      );
  }, [result, action, demoMode, receipt]);
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) reload((x) => x + 1);
    };
    window.addEventListener("focus", refresh);
    const timer = setInterval(refresh, 30000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  useEffect(() => {
    if (!receipt) return;
    let active = true;
    fetch("/api/reality?receipt=" + encodeURIComponent(receipt), {
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const value = (await r.json()) as { status: string };
        if (active) {
          setStatus(value.status);
        }
      })
      .catch(() => {
        if (active) setStatus("unknown");
      });
    return () => {
      active = false;
    };
  }, [receipt, retry]);
  useEffect(() => {
    let active = true;
    fetch("/api/reality?" + new URLSearchParams({ service, area }), {
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (active) show(data as Result);
      })
      .catch(() => {
        if (active && firstLoad.current) fail(true);
      });
    return () => {
      active = false;
    };
  }, [service, area, retry]);
  const success = receipt && (
    <div className="notice rc-receipt" role="status">
      <strong>
        {status === "visible"
          ? t("Approved", "অনুমোদিত")
          : status === "hidden"
            ? t("Not published", "প্রকাশ করা হয়নি")
            : status === "unknown"
              ? t("Status unavailable", "অবস্থা জানা যায়নি")
              : t("Submitted for review", "পর্যালোচনার জন্য জমা হয়েছে")}
      </strong>
      <p>
        {t("Receipt ID", "রসিদ নম্বর")} · <code>{receipt}</code>
      </p>
      {status === "pending" && (
        <p>
          {t(
            "A reviewer will check your report. Only approved visits count, starting in the selected month. Check here for updates.",
            "পর্যালোচনার পর অনুমোদিত হলে বাছাই করা মাস থেকে হিসাবে যোগ হবে। অবস্থা এখানে দেখুন।",
          )}
        </p>
      )}
      <button className="button outline" onClick={() => reload((x) => x + 1)}>
        {t("Refresh status", "অবস্থা দেখুন")}
      </button>
    </div>
  );
  if (error)
    return (
      <>
        {success}
        <p role="alert">{t("Could not load reports.", "তথ্য লোড করা যায়নি।")}</p>
        <button
          className="button outline"
          onClick={() => {
            fail(false);
            reload(retry + 1);
          }}
        >
          {t("Retry", "আবার চেষ্টা করুন")}
        </button>
      </>
    );
  if (!result) return <p role="status">{t("Loading reports…", "তথ্য আসছে…")}</p>;
  const { info, real } = result;
  const keys = documentKeys(service);
  const docs: Record<string, string> = Object.fromEntries(
    keys.map((key) => [key, docNames[key][bn ? 0 : 1]]),
  );
  const checklist = [
    ...new Set(
      info.docs
        .map((d, i) => (bn ? bangla(d) : englishDocument(slug, i, d)).trim())
        .filter(Boolean),
    ),
  ];
  info.docs.forEach((d, i) => {
    const title = bn ? bangla(d) : englishDocument(slug, i, d);
    if (!forCell(service, area).length && !Object.values(docs).includes(title))
      docs[i] = title;
  });
  const header = bn ? disclosure[0] : prefix;
  const num = (v: number) => v.toLocaleString(bn ? "bn-BD" : "en-US");
  const money = (v: number) => (bn ? "৳" : "Tk ") + num(v);
  const official =
    service === "correction"
      ? feeTier(bn)
      : info.fee == null
        ? info.detail || t("Confirm with the office", "অফিসে নিশ্চিত করুন")
        : money(info.fee);
  const times: Record<string, string> = {
    birth:
      "The decision period depends on when the correction is requested. Check the registrar’s instructions.",
    birthDate: "Check the decision period with the birth registrar.",
    correction:
      "Timing depends on the field and checks required. Confirm with the election office.",
    "team-deep-hsf-001":
      "No fixed national processing period. Selection and available allocations apply.",
    "e-mutation-application":
      "28 working days in the published process. Confirm locally.",
  };
  const duration =
    !bn && times[service]
      ? times[service]
      : info.time
        ? bn
          ? bangla(info.time).replace(/days?/gi, "দিন")
          : info.time
        : t("Confirm with the office", "অফিসে নিশ্চিত করুন");
  const exact = new URL("/experience", window.location.origin);
  exact.searchParams.set("service", service);
  exact.searchParams.set("area", area);
  const demoLine =
    demoMode && rows.length
      ? header +
        "\n" +
        num(rows.length) +
        t(" experiences · Median", "টি অভিজ্ঞতা · মধ্যক") +
        " " +
        money(median("amount", rows)) +
        " · " +
        num(median("days", rows)) +
        t(" days", " দিন")
      : "";
  const message = [
    demoLine,
    t("Janun Card", "জানুন কার্ড"),
    title,
    location,
    t("Official fee", "সরকারি ফি") + " " + official,
    t("Official time", "সরকারি সময়") + " " + duration,
    ...checklist,
    t("Approved reports", "অনুমোদিত প্রতিবেদন") + " " + num(real.n),
    real.stats
      ? t("Real median", "আসল মধ্যক") +
        " " +
        money(real.stats.amount.median) +
        " · " +
        num(real.stats.days.median) +
        t(" days", " দিন")
      : t("Five approved reports required", "৫টি অনুমোদিত প্রতিবেদন প্রয়োজন"),
    info.url,
    exact.href,
  ]
    .filter(Boolean)
    .join("\n");
  async function share(native: boolean) {
    try {
      if (native && navigator.share) {await navigator.share({ text: message });tell(t("Shared","শেয়ার হয়েছে"))}
      else {
        await navigator.clipboard.writeText(message);
        tell(t("Copied", "কপি হয়েছে"));
      }
    } catch {
      tell(t("Sharing failed or was cancelled. Select the card text to copy.", "শেয়ার সম্পন্ন হয়নি। কার্ডের লেখা বেছে কপি করুন।"));
    }
  }
  const missing = t("Not listed", "তথ্য নেই");
  function summary(s: Result["real"]) {
    const v = s.stats;
    return (
      <div className="rc-summary">
        <div className="rc-meta">
          <b>{t("Citizen reports", "নাগরিকের তথ্য")}</b> {num(s.n)}{" "}
          {t("reports", "জনের তথ্য")} ·{" "}
          {s.all ? t("All time", "সব সময়") : t("Last 90 days", "গত ৯০ দিন")}
        </div>
        <div className="rc-grid">
          <div>
            {t("Official fee", "সরকারি ফি")}
            <strong>{official}</strong>
            {t("Official time", "সরকারি সময়")}
            <strong>{duration}</strong>
          </div>
          <div>
            {t("Paid · median", "দিয়েছেন · মধ্যক")}
            <strong>{v ? money(v.amount.median) : "—"}</strong>
            {t("Time · median", "সময় · মধ্যক")}
            <strong>{v ? num(v.days.median) + t(" days", " দিন") : "—"}</strong>
          </div>
        </div>
        {v ? (
          <>
            {v.common.length > 0 && (
              <p>
                <b>{t("Common documents", "যেসব কাগজ লেগেছে")}</b> ·{" "}
                {v.common
                  .map((d) => docs[d] ?? checklist[Number(d)])
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            <p>
              {t("Typical range (middle 50%)", "সাধারণ পরিসর (মাঝের ৫০%)")} ·{" "}
              {money(v.amount.low)}–{money(v.amount.high)} · {num(v.days.low)}–
              {num(v.days.high)} {t("days", "দিন")}
            </p>
          </>
        ) : (
          <p>
            {t(
              "Too few reports for this area. Share your experience.",
              "এই এলাকার জন্য এখনো যথেষ্ট তথ্য নেই। আপনার অভিজ্ঞতা জানান।",
            )}
          </p>
        )}
      </div>
    );
  }
  const figures = (
    <>
      <h3 className="rc-figures">
        {t("Citizen experiences", "মানুষের অভিজ্ঞতা")} - {location} ({num(real.n)}
        )
      </h3>
      {!real.stats && (
        <p>
          {t("Official fee", "সরকারি ফি")} · <strong>{official}</strong>
        </p>
      )}
      {service === "e-mutation-application" && (
        <small>
          {t(
            "Tk 70 at application and Tk 1,100 after approval.",
            "আবেদনে ৳৭০ এবং অনুমোদনের পর ৳১,১০০।",
          )}
        </small>
      )}
      {!real.stats && (
        <p className="notice">
          <strong>
            {t(
              "Not enough real reports yet. At least five approved reports are needed.",
              "পর্যাপ্ত আসল তথ্য নেই। অন্তত ৫টি অনুমোদিত প্রতিবেদন প্রয়োজন।",
            )}
          </strong>
        </p>
      )}
      {real.stats && summary(real)}
    </>
  );
  const reference =
    override ??
    comparison(
      service,
      area,
      real.stats?.amount.median,
      demoMode ? rows : undefined,
    );
  const { mid, sample } = reference;
  const risk =
    estimate.amount == null
      ? "normal"
      : flag(estimate.amount, estimate.cost, info.fee, mid);
  const differs =
    estimate.amount != null && mismatch(estimate.amount, estimate.cost);
  const fmtMonth = (value: string) =>
    new Date(value + "-01T00:00Z").toLocaleString(bn ? "bn-BD" : "en-GB", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  const warning = t(
    "Adjust the breakdown to match the total.",
    "যোগফল মোট খরচের সঙ্গে মিলছে না। হিসাব ঠিক করুন।",
  );
  const compare = (
    <>
      <div>
        {t("Official fee", "সরকারি ফি")} · {official}
      </div>
      <div>
        {sample
          ? t("Demo median", "ডেমো মধ্যক")
          : t("Citizen median", "আসল মধ্যক")}{" "}
        · {mid === null ? "—" : money(mid)}
      </div>
    </>
  );
  function readForm(element: HTMLFormElement) {
    const f = new FormData(element),
      issues: Record<string, string> = {};
    for (const field of ["amount", "days"]) {
      f.set(field, latinDigits(String(f.get(field) ?? "").trim()));
      const limit = field === "days" ? 3650 : 1000000;
      if (!/^\d+$/.test(String(f.get(field))) || Number(f.get(field)) > limit)
        issues[field] =
          t(
            "Enter a whole number from 0 to ",
            "০ থেকে এই সীমার মধ্যে পূর্ণসংখ্যা দিন — ",
          ) + num(limit);
    }
    const other = String(f.get("other") || "").trim();
    if (!/^[\p{L}\p{M} .()/-]*$/u.test(other))
      issues.other = t(
        "Use letters only, without personal details.",
        "শুধু অক্ষরে লিখুন, ব্যক্তিগত তথ্য দেবেন না।",
      );
    const displayName = f.has("anonymous")
      ? ""
      : String(f.get("displayName") || "").trim();
    if (!f.has("anonymous") && !namePattern.test(displayName))
      issues.displayName = t(
        "Enter your name without numbers.",
        "নম্বর ছাড়া আপনার নাম লিখুন।",
      );
    const consent = f.has("consent"),
      office = f.get("office"),
      story = String(f.get("story") || "").trim();
    const inputs = costLabels.map((_, i) =>
      latinDigits(String(f.get("cost" + i) || "").trim()),
    );
    const cost = inputs.some(Boolean) ? inputs.map(Number) : undefined;
    if (!consent)
      issues.consent = t(
        "Confirm before submitting.",
        "জমা দেওয়ার আগে সম্মতি দিন।",
      );
    if (!office)
      issues.office = t("Select an office type.", "অফিসের ধরন বাছুন।");
    if (!storyPattern.test(story))
      issues.story = t(
        "Use words only. Omit all identifiers.",
        "শুধু কথায় লিখুন। পরিচয় বা নম্বর দেবেন না।",
      );
    const invalid = inputs.findIndex(
      (x) => !/^\d*$/.test(x) || Number(x) > 1000000,
    );
    if (invalid >= 0)
      issues["cost" + invalid] = t(
        "Enter whole amounts up to 1,000,000.",
        "১০,০০,০০০ পর্যন্ত পূর্ণ টাকায় লিখুন।",
      );
    const amount = Number(f.get("amount"));
    if(invalid<0&&!issues.amount&&mismatch(amount,cost))issues.cost0=warning;
    estimateCost({
      amount: issues.amount ? undefined : amount,
      cost: invalid < 0 ? cost : undefined,
    });
    if (attempted.current) validate(issues);
    return {
      issues,
      data: {
        service,
        area,
        amount,
        days: Number(f.get("days")),
        documents: f.getAll("doc").map(String),
        outcome: String(f.get("outcome")),
        month,
        other,
        office: String(office),
        story,
        cost,
        consent,
        displayName,
        anonymous: f.has("anonymous"),
        publicConsent: true,
      },
    };
  }
  async function submit(e?: FormEvent<HTMLFormElement>, confirmed = false) {
    e?.preventDefault();
    if (!form.current || busy || done) return;
    attempted.current = true;
    const { issues, data } = readForm(form.current);
    const first = [
      "displayName",
      "office",
      "amount",
      "days",
      ...costLabels.map((_, i) => "cost" + i),
      "story",
      "other",
      "consent",
    ].find((k) => issues[k]);
    if (first) {
      const field = form.current.elements.namedItem(first) as HTMLElement;
      field.focus();
      field.scrollIntoView?.({ block: "center" });
      return;
    }
    const risk = flag(data.amount, data.cost, info.fee, mid);
    if (!confirmed && (risk !== "normal" || mismatch(data.amount, data.cost))) {
      sheet.current?.showModal();
      return;
    }
    wait(true);
    try {
      if (demoMode) {
        saveDemo(publicVisit(data, { ...data, risk }));
        toggle(false);
        attempted.current = false;
        validate({});
        estimateCost({});
        hideName(false);
        expand(false);
        setMonth(monthNow());
        requestAnimationFrame(() =>
          document
            .querySelector(".rc-sample")
            ?.scrollIntoView?.({ block: "start" }),
        );
        return;
      }
      const response = await fetch("/api/reality", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, confirmed }),
        signal: AbortSignal.timeout(20000),
      });
      if (response.status === 409) {
        setOverride(
          (
            (await response.json()) as {
              reference: ReturnType<typeof comparison>;
            }
          ).reference,
        );
        sheet.current?.showModal();
        return;
      }
      if (!response.ok) throw Error();
      const { id } = (await response.json()) as { id: string };
      if (!id) throw Error();
      try {
        sessionStorage.setItem(key + "-receipt", id);
      } catch {}
      setStatus("pending");
      setReceipt(id);
      toggle(false);
      reload((x) => x + 1);
      requestAnimationFrame(() =>
        document
          .querySelector(".rc-receipt")
          ?.scrollIntoView?.({ block: "center" }),
      );
    } catch {
      validate({
        save: t(
          "Could not save. Check your connection and retry.",
          "সংরক্ষণ হয়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
        ),
      });
    } finally {
      wait(false);
    }
  }
  return (
    <>
      {demoMode && (
        <button
          className="button outline"
          onClick={() => {
            const url = new URL(window.location.href);
            for (const k of ["frame", "demo"]) url.searchParams.delete(k);
            url.searchParams.set("service", service);
            url.searchParams.set("area", area);
            url.searchParams.set("action", "report");
            if(inline){history.replaceState(history.state,"",url);returnToReal();return}
            localStorage.setItem("janun-view", "desktop");
            (window.name === "janun-device"
              ? window.parent
              : window
            ).location.assign(url.href);
          }}
        >
          {t("Open the real report form", "আসল ফর্মে অভিজ্ঞতা জানান")}
        </button>
      )}
      {inline&&<div className="rc-inline">
      <RealityExamples service={service} area={area} bn={bn} docs={docs} fee={info.fee} mid={mid} expanded/></div>}
      {figures}

      <details>
        <summary>
          {t("How are these figures calculated?", "এই হিসাব কীভাবে করা হয়?")}
        </summary>
        <p>
          {t(
            "The median is the middle value after sorting. We combine visits in this area, including unfinished work. We use the last 90 days, then all time if needed. Five approved reports are required. Pending, held and future visits are excluded.",
            "ছোট থেকে বড় সাজালে মাঝখানের মানটি মধ্যক। জোড় সংখ্যায় মাঝের দুটির গড় নেওয়া হয়। একই এলাকার চলমান ও অসম্পূর্ণ কাজও হিসাবে আছে। গত ৯০ দিনে ৫টি অনুমোদিত প্রতিবেদন না থাকলে সব সময়ের তথ্য দেখা হয়। তাতেও ৫টি না হলে মধ্যক দেখানো হয় না। অপেক্ষমাণ, স্থগিত ও ভবিষ্যৎ মাসের তথ্য হিসাবে আসে না।",
          )}
        </p>
      </details>
      {info.url && (
        <a
          className="rc-source"
          href={info.url}
          target="_blank"
          rel="noreferrer"
        >
          {t("Check official source", "সরকারি উৎস দেখুন")} ↗
        </a>
      )}
      {success}
      <div className="rc-actions">
        {!done && (
          <button
            className="button dark"
            aria-expanded={open}
            onClick={() => {
              attempted.current = false;
              validate({});
              estimateCost({
                amount: preview ? example.amount : undefined,
                cost: preview ? example.cost : undefined,
              });
              hideName(false);
              expand(false);
              setMonth(monthNow());
              toggle(!open);
              if (!open)
                requestAnimationFrame(() =>
                  document
                    .querySelector(".rc form")
                    ?.scrollIntoView?.({ block: "start" }),
                );
            }}
          >
            {open
              ? t("Close form", "ফর্ম বন্ধ করুন")
              : t(
                  "Share your experience - 30 seconds",
                  "আপনার অভিজ্ঞতা জানান - ৩০ সেকেন্ড",
                )}
          </button>
        )}
        <button
          className="button outline"
          onClick={() => {
            setCard(!card);
            if (!card)
              requestAnimationFrame(() =>
                document
                  .querySelector(".rc-card")
                  ?.scrollIntoView?.({ block: "start" }),
              );
          }}
        >
          <Printer size={17} />
          {t("Janun Card · QR & share", "জানুন কার্ড · কিউআর ও শেয়ার")}
        </button>
      </div>
      {card && (
        <section
          className="rc-card"
          onCopy={(e) => {
            if (demoLine) {
              e.preventDefault();
              e.clipboardData.setData("text/plain", message);
            }
          }}
        >
          <h3>{t("Janun Card", "জানুন কার্ড")}</h3>
          <QRCodeSVG value={exact.href} size={145} marginSize={4} />
          <p style={{ whiteSpace: "pre-line" }}>{message}</p>
          <div className="rc-actions">
            <button className="button dark" onClick={() => {if(printPreview.current?.showModal)printPreview.current.showModal();else window.print()}}>
              {t("Print or save PDF", "প্রিন্ট বা পিডিএফ")}
            </button>
            <button className="button outline" onClick={() => share(false)}>
              {t("Copy card", "কার্ড কপি")}
            </button>
            <button className="button outline" onClick={() => share(true)}>
              {t("Share", "শেয়ার")}
            </button>
          </div>
          <p role="status">{notice}</p>
        </section>
      )}
      {open && !done && (
        <form
          ref={form}
          noValidate
          onChange={(e) => readForm(e.currentTarget)}
          onSubmit={submit}
          onCopy={(e) => {
            if (demoMode) {
              e.preventDefault();
              e.clipboardData.setData(
                "text/plain",
                header + "\n" + window.getSelection(),
              );
            }
          }}
        >
          {!demoMode && (
            <strong>
              {t(
                "Real report · submit only your own visit",
                "আসল প্রতিবেদন · শুধু নিজের অভিজ্ঞতা দিন",
              )}
            </strong>
          )}
          {demoMode && (
            <strong>
              {t(
                "Practice here. Saved only in this tab until reset.",
                "অনুশীলন করুন। ডেমো মুছে ফেলা পর্যন্ত শুধু এই ট্যাবে থাকবে।",
              )}
            </strong>
          )}
          <h3>
            {t("Your visit", "আপনার অভিজ্ঞতা")} · {location}
          </h3>
          {!anonymous && (
            <label>
              {t(
                "Your name (shown with your experience)",
                "আপনার নাম (অভিজ্ঞতার সঙ্গে দেখানো হবে)",
              )}{" "}
              *
              <input
                required
                name="displayName"
                maxLength={60}
                autoComplete="off"
                defaultValue={preview ? example.name[bn ? 0 : 1] : ""}
                aria-invalid={!!errors.displayName}
              />
              <small>
                {t(
                  "Name only. No phone, NID or address.",
                  "শুধু নাম দিন। ফোন, এনআইডি বা ঠিকানা দেবেন না।",
                )}
              </small>
              <span role="alert">{errors.displayName}</span>
            </label>
          )}
          <label className="rc-check">
            <input
              type="checkbox"
              name="anonymous"
              checked={anonymous}
              onChange={(e) => hideName(e.target.checked)}
            />
            {t("Submit without showing my name", "নাম না দেখিয়ে জমা দিন")}
          </label>
          <label>
            {t("Office type", "অফিসের ধরন")} *
            <select
              aria-invalid={!!errors.office}
              name="office"
              defaultValue={preview ? example.office : ""}
              required
            >
              <option value="">{t("Select", "বাছুন")}</option>
              {Object.entries(offices).map(([id, v]) => (
                <option key={id} value={id}>
                  {v[bn ? 0 : 1]}
                </option>
              ))}
            </select>
            <span role="alert">{errors.office}</span>
          </label>
          {["amount", "days"].map((f, i) => (
            <label key={f}>
              {i
                ? t("Days taken", "কত দিন লেগেছে?")
                : t("Total paid (Tk)", "মোট কত টাকা দিয়েছেন?")}{" "}
              *
              <input
                name={f}
                defaultValue={
                  preview
                    ? f === "amount"
                      ? example.amount
                      : example.days
                    : ""
                }
                type="text"
                required
                inputMode="numeric"
                aria-invalid={!!errors[f]}
              />
              {errors[f] && <span role="alert">{errors[f]}</span>}
            </label>
          ))}
          <div className="rc-compare" aria-live="polite">
            {compare}
            <CostBadge risk={risk} bn={bn} />
          </div>
          <fieldset>
            <legend>
              {t(
                "Cost breakdown in taka (optional)",
                "খরচের হিসাব টাকায় (ঐচ্ছিক)",
              )}
            </legend>
            {costLabels.map((label, j) => (
              <label key={j}>
                {label[bn ? 0 : 1]}
                <input
                  aria-invalid={!!errors["cost" + j]}
                  name={"cost" + j}
                  inputMode="numeric"
                  defaultValue={preview ? example.cost[j] : ""}
                />
                <span role="alert">{errors["cost" + j]}</span>
              </label>
            ))}
            {differs && <p role="alert">{warning}</p>}
          </fieldset>
          <label>
            {t(
              "What happened? No names, addresses or numbers (optional)",
              "কী ঘটেছিল? নাম, ঠিকানা বা নম্বর দেবেন না (ঐচ্ছিক)",
            )}
            <textarea
              key={preview ? String(bn) : "real"}
              name="story"
              maxLength={240}
              rows={3}
              defaultValue={preview ? example.story[bn ? 0 : 1] : ""}
            />
            <span role="alert">{errors.story}</span>
          </label>
          <fieldset>
            <legend>{t("Documents requested", "কোন কোন কাগজ লেগেছে?")}</legend>
            {Object.entries(docs).map(([id, label]) => (
              <label className="rc-check" key={id}>
                <input
                  type="checkbox"
                  name="doc"
                  defaultChecked={preview && example.documents.includes(id)}
                  value={id}
                  onChange={
                    id === "other" ? (e) => expand(e.target.checked) : undefined
                  }
                />
                {label}
              </label>
            ))}
          </fieldset>
          {more && (
            <label>
              {t("Document type only (optional)", "শুধু কাগজের ধরন (ঐচ্ছিক)")}
              <input name="other" maxLength={50} />
              <span role="alert">{errors.other}</span>
            </label>
          )}
          <label>
            {t("Completed?", "কাজটি কি সম্পন্ন হয়েছে?")} *
            <select
              name="outcome"
              defaultValue={
                !preview
                  ? "completed"
                  : example.outcome === "no"
                    ? "incomplete"
                    : example.outcome === "ongoing"
                      ? "in-progress"
                      : "completed"
              }
            >
              <option value="completed">{t("Yes", "হ্যাঁ")}</option>
              <option value="incomplete">{t("No", "না")}</option>
              <option value="in-progress">
                {t("In progress", "এখনো চলছে")}
              </option>
            </select>
          </label>
          <fieldset className="rc-month">
            <legend>{t("Visit month", "অভিজ্ঞতার মাস")} *</legend>
            <strong aria-live="polite">{fmtMonth(month)}</strong>
            <select
              aria-label={t("Year", "বছর")}
              value={month.slice(0, 4)}
              onChange={(e) => setMonth(e.target.value + month.slice(4))}
            >
              {Array.from(
                { length: lastYear() - 2019 },
                (_, j) => 2020 + j,
              ).map((y) => (
                <option key={y} value={y}>
                  {bn ? String(y).replace(/\d/g, (v) => "০১২৩৪৫৬৭৮৯"[+v]) : y}
                </option>
              ))}
            </select>
            <div>
              {Array.from(
                { length: 12 },
                (_, j) => month.slice(0, 5) + String(j + 1).padStart(2, "0"),
              ).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={month === v}
                  onClick={() => setMonth(v)}
                >
                  {fmtMonth(v).split(" ")[0]}
                </button>
              ))}
            </div>
            {month > monthNow() && (
              <small>
                {t(
                  "Future month · excluded until then",
                  "আসন্ন মাসের তথ্য · ওই মাস থেকে হিসাবে যোগ হবে",
                )}
              </small>
            )}
          </fieldset>
          <label className="rc-check">
            <input type="checkbox" name="consent" required />
            {demoMode
              ? t(
                  "Save this example in this tab only.",
                  "এই উদাহরণ শুধু এই ট্যাবে রাখুন।",
                )
              : t(
                  "This is my visit. After review, my experience, area, cost and name (unless hidden) may be public. I included no phone, NID or address.",
                  "এটি আমার অভিজ্ঞতা। পর্যালোচনার পর অভিজ্ঞতা, এলাকা, খরচ ও নাম (গোপন না রাখলে) প্রকাশে সম্মত। ফোন, এনআইডি বা ঠিকানা দিইনি।",
                )}{" "}
            *
          </label>
          <span role="alert">{errors.consent}</span>
          <span role="alert">{errors.save}</span>
          <button className="button dark" disabled={busy}>
            {busy
              ? t("Saving…", "যোগ হচ্ছে…")
              : errors.save
                ? t("Retry", "আবার চেষ্টা করুন")
                : t("Submit report", "তথ্য জমা দিন")}
          </button>
        </form>
      )}
      {card&&<dialog ref={printPreview} className="rc-confirm card-print-preview" aria-label={t("Print preview","প্রিন্টের পূর্বরূপ")}>
        <div className="rc-actions"><button className="button outline" onClick={()=>printPreview.current?.close()}>{t("Close","বন্ধ করুন")}</button>
        <button className="button dark" onClick={()=>{printPreview.current?.close();requestAnimationFrame(()=>window.print())}}>{t("Print","প্রিন্ট করুন")}</button></div>
        <QRCodeSVG value={exact.href} size={106} marginSize={4}/>
        <label>{t('Name (optional, on this copy only)','নাম (ঐচ্ছিক, শুধু এই কপিতে)')}<input value={printName} maxLength={60} onChange={e=>setPrintName(e.target.value.replace(/[^\p{L}\p{M} .’-]/gu,''))}/></label>
        <section className="janun-preview">
          <h2>{t("Janun Card","জানুন কার্ড")}</h2>
          {demoLine&&<strong>{demoLine}</strong>}
          <h3>{title} · {location}</h3>
          <p>{t("Official fee","সরকারি ফি")} · <b>{official}</b></p>
          <p>{t("Official time","সরকারি সময়")} · {duration}</p>
          <h3>{t("Official checklist","সরকারি নথির তালিকা")}</h3>
          {checklist.map((d,i)=><p key={i}>□ {d}</p>)}
          <h3>{t("Approved reports","অনুমোদিত প্রতিবেদন")} · {num(real.n)}</h3>
          <p>{real.stats?money(real.stats.amount.median)+" · "+num(real.stats.days.median)+t(" days"," দিন"):t("Five approved reports required","৫টি অনুমোদিত প্রতিবেদন প্রয়োজন")}</p>
          <small>{info.url}</small>
        </section>
        </dialog>}
      <dialog ref={sheet} aria-labelledby="rc-confirm" className="rc-confirm">
        <h3 id="rc-confirm">
          {t("Are these details correct?", "তথ্য ঠিক আছে তো?")}
        </h3>
        <CostBadge risk={risk} bn={bn} />
        {compare}
        <p>
          <b>
            {t("Your total", "আপনার মোট খরচ")} · {money(estimate.amount ?? 0)}
          </b>
        </p>
        {[
          [mid, t("Difference from median", "মধ্যক থেকে পার্থক্য")],
          [info.fee, t("Difference from fee", "ফি থেকে পার্থক্য")],
        ].map(
          ([base, label]) =>
            typeof base === "number" && (
              <div key={label}>
                {label} · {money((estimate.amount ?? 0) - base)}
              </div>
            ),
        )}
        <p>
          {estimate.cost
            ?.map((v, j) => costLabels[j][bn ? 0 : 1] + " " + money(v))
            .join(" · ") ||
            t("No breakdown provided", "খরচের বিবরণ দেওয়া হয়নি")}
        </p>
        {differs && <p role="alert">{warning}</p>}
        <div className="rc-actions">
          <button
            className="button outline"
            onClick={() => sheet.current?.close()}
          >
            {t("Edit", "সম্পাদনা")}
          </button>
          <button
            className="button dark"
            onClick={() => {
              sheet.current?.close();
              void submit(undefined, true);
            }}
          >
            {t("Confirm", "নিশ্চিত করুন")}
          </button>
        </div>
      </dialog>
      {!inline&&<RealityExamples
        service={service}
        area={area}
        bn={bn}
        reports={result.reports}
        docs={docs}
        fee={info.fee}
        mid={mid}
      />}
      {card &&
        createPortal(
          <article className="rc-print">{printName&&<p>{printName}</p>}
            <QRCodeSVG value={exact.href} size={115} marginSize={4} />
            <h1>{t("Janun Card", "জানুন কার্ড")}</h1>
            {demoLine && (
              <strong style={{ whiteSpace: "pre-line" }}>{demoLine}</strong>
            )}
            <p>{duration}</p>
            <p>{info.url}</p>
            <h2>{name}</h2>
            <p>
              {title !== name && title + " · "}
              {location} ·{" "}
              {new Date().toLocaleDateString(bn ? "bn-BD" : "en-GB")}
            </p>
            {figures}
            <h3>{t("Official checklist", "সরকারি নথির তালিকা")}</h3>
            {info.docs.length
              ? checklist.map((d, i) => <p key={i}>□ {d}</p>)
              : missing}
            <hr />
            {t(
              "Check official information before visiting.",
              "যাওয়ার আগে সরকারি তথ্য মিলিয়ে নিন।",
            )}
          </article>,
          document.body,
        )}
    </>
  );
}
