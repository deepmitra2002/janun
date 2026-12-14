"use client";
import { createContext, useContext, type ClipboardEvent } from "react";
import {
  disclosure,
  offices,
  costLabels,
  label,
  tag,
  queued,
  docNames,
  median,
  prefix,
  claims,
} from "@/lib/report-examples";
export const DemoMode = createContext(false);
function copy(e: ClipboardEvent) {
  e.preventDefault();
  e.clipboardData.setData("text/plain", prefix + "\n" + window.getSelection());
}
import { useVisits } from "./report-store";
import { monthNow } from "@/lib/reality";
import { flag, mismatch, type Visit } from "@/lib/report-policy";
import { CostBadge } from "./report-badge";
export function RealityExamples({
  service,
  area,
  bn,
  expanded=false,reports = [],
  docs = {},
  fee = null,
  mid = null,
}: {
  service: string;
  area: string;
  bn: boolean;
  expanded?:boolean;reports?: Visit[];
  docs?: Record<string, string>;
  fee?: number | null;
  mid?: number | null;
}) {
  const demo = useContext(DemoMode);
  const visits = useVisits(service, area);
  const list = demo ? visits.all : reports;
  const rows = demo
      ? visits.current
      : list.filter((x) => x.month <= monthNow()),
    queue = queued(service, area),
    t = (b: string, e: string) => (bn ? b : e),
    n = (x: number) => x.toLocaleString(bn ? "bn-BD" : "en-GB"),
    i = bn ? 0 : 1;
  if (!demo && !list.length) return null;
  const reference =
    mid ?? (demo && rows.length ? median("amount", rows) : null);
  const risk = (v: Visit) => v.risk ?? flag(v.amount, v.cost, fee, reference);
  const doc = (key: string) => docs[key] || docNames[key]?.[i] || key;
  return (
    <aside
      className="jr-demo rc-sample"
      onCopy={
        demo
          ? (e) => {
              e.preventDefault();
              e.clipboardData.setData(
                "text/plain",
                disclosure[i] + "\n" + window.getSelection(),
              );
            }
          : undefined
      }
    >
      {demo ? (
        <b className="persona-chip">{disclosure[i]}</b>
      ) : (
        <b>{t("অনুমোদিত অভিজ্ঞতা", "Approved experiences")}</b>
      )}
      {!list.length ? (
        <p>{t("এখানে নমুনা নেই।", "No examples here.")}</p>
      ) : (
        <>
          {demo && rows.length > 0 && (
            <>
              <h3>
                {n(rows.length)}
                {t("টি অভিজ্ঞতা", " experiences")}
              </h3>
              <strong>
                {t("মধ্যক খরচ", "Median paid")} ৳{n(median("amount", rows))} ·{" "}
                {n(median("days", rows))} {t("দিন", "days")}
              </strong>
              <p>
                {["completed", "no", "ongoing"]
                  .map(
                    (k, j) =>
                      t(
                        ["সম্পন্ন", "হয়নি", "চলছে"][j],
                        ["Completed", "Incomplete", "In progress"][j],
                      ) +
                      " " +
                      n(rows.filter((r) => r.outcome === k).length),
                  )
                  .join(" · ")}
              </p>
              <p>
                {Array.from(new Set(rows.flatMap((r) => r.documents)))
                  .map(
                    (k) =>
                      doc(k) +
                      " " +
                      n(rows.filter((r) => r.documents.includes(k)).length),
                  )
                  .join(" · ")}
              </p>
              <p role="status">{t("এখন গণনায়","Counted now")} {n(rows.length)} · {t("চিহ্নিত","Flagged")} {n(rows.filter(v=>risk(v)!=="normal").length)} · {t("আসন্ন","Upcoming")} {n(list.length-rows.length)} · {t("এই ট্যাবে যোগ","Added here")} {n(visits.added.length)}</p>
              {!expanded&&<p>
                {t("দৃশ্যমান","Visible")} {n(rows.length)} · {t("চিহ্নিত","Flagged")} {n(rows.filter(v=>risk(v)!=="normal").length)} · {t(
                  "পর্যালোচনার তালিকা · হিসাবের বাইরে",
                  "Moderation queue · excluded",
                )}{" "}
                · {n(queue.filter((r) => r.status === "pending").length)}{" "}
                {t("অপেক্ষমাণ", "pending")} ·{" "}
                {n(queue.filter((r) => r.status === "held").length)}{" "}
                {t("স্থগিত", "held")}
              </p>}
            </>
          )}
          {rows.length > 0 && (
            <p>
              {t("সীমা", "Range")} ৳{n(Math.min(...rows.map((r) => r.amount)))}{" "}
              - ৳{n(Math.max(...rows.map((r) => r.amount)))}{" "}
              {rows.some((v) => risk(v) !== "normal") && (
                <>
                  {" "}
                  · {t("চিহ্নিত খরচ", "Flagged costs")}{" "}
                  {rows
                    .filter((v) => risk(v) !== "normal")

                    .map((v) => "৳" + n(v.amount))
                    .join(", ")}
                </>
              )}
            </p>
          )}
          <details
            className="persona-list"
            open={expanded||!demo || !!visits.added.length}
          >
            <summary>{t("সবার অভিজ্ঞতা পড়ুন", "Read experiences")}</summary>
            {list.map((r, index) => {
              const place =
                area === "savar"
                  ? t("সাভার", "Savar")
                  : area === "dhaka-city"
                    ? t("ঢাকা শহর", "Dhaka city")
                    : t("অন্যান্য এলাকা", "Other areas");
              const date = new Date(r.month + "-01T00:00:00Z").toLocaleString(
                bn ? "bn-BD" : "en-GB",
                { month: "short", year: "numeric", timeZone: "UTC" },
              );
              return (
                <article key={index}>
                  <header>
                    <strong>{r.name[i]}</strong>
                    <time dateTime={r.month}>{date}</time>
                  </header>
                  <div>
                    {place} · {offices[r.office][i]}
                  </div>
                  <p>
                    <b>
                      ৳{n(r.amount)} · {n(r.days)} {t("দিন", "days")}
                    </b>{" "}
                    ·{" "}
                    {r.outcome === "completed"
                      ? t("সম্পন্ন", "Completed")
                      : r.outcome === "no"
                        ? t("অসম্পূর্ণ", "Incomplete")
                        : t("চলছে", "In progress")}
                  </p>
                  {r.month > monthNow() && (
                    <b className="rc-upcoming">
                      {t("আসন্ন মাসের তথ্য", "Future month")}
                    </b>
                  )}
                  <CostBadge bn={bn} risk={risk(r)} />
                  {mismatch(r.amount, r.cost) && (
                    <small>
                      {t("খরচের যোগফল মেলেনি", "Breakdown differs from total")}
                    </small>
                  )}
                  <p>{r.story[i]}</p>
                  {r.cost.length > 0 && (
                    <div>
                      {r.cost
                        .flatMap((v, j) =>
                          v || !j ? [costLabels[j][i] + " ৳" + n(v)] : [],
                        )
                        .join(" · ")}
                    </div>
                  )}
                  <div>
                    {t("চেয়েছে", "Asked for")} ·{" "}
                    {r.documents.map(doc).join(", ") || "—"}
                  </div>
                </article>
              );
            })}
          </details>
        </>
      )}
    </aside>
  );
}
const examples: Record<string, string[][]> = {
  "/recover": [
    [
      "পাসপোর্টের পুলিশ যাচাই বাকি",
      "Passport police verification pending",
      "কোন ধাপ বাকি? আবেদন রসিদ ও স্ট্যাটাস রাখুন।",
      "Which check remains? Bring the receipt and status record.",
    ],
    [
      "জন্ম সংশোধনে আরও প্রমাণ চেয়েছে",
      "Birth correction returned for evidence",
      "কোন প্রমাণ নেবে? ফেরত বার্তা ও সনদ রাখুন।",
      "Which proof is accepted? Gather the return message and certificate.",
    ],
    [
      "নামজারির ঘাটতি পূরণের প্রস্তুতি",
      "Mutation document gap prepared",
      "কোন অনুলিপি লাগবে? নোটিশ ও দলিল মিলিয়ে নিন।",
      "Which copy is missing? Compare the notice and deed.",
    ],
  ],
  "/contact": [
    [
      "সাধারণ মতামত",
      "General feedback",
      "ধাপগুলো আরও ছোট করুন।",
      "Please shorten the steps.",
    ],
    [
      "তথ্য সংশোধন",
      "Information correction",
      "[Demo page] উৎসের লিংক পরীক্ষা করুন।",
      "[Demo page] Please check the source link.",
    ],
    [
      "সেবা প্রস্তাব",
      "Suggest a service",
      "নতুন শিক্ষার্থী গাইড চাই।",
      "Please add a new student guide.",
    ],
    [
      "কারিগরি সমস্যা",
      "Technical issue",
      "ছোট পর্দায় লেখা কেটে যাচ্ছে।",
      "Text is clipped on small screens.",
    ],
  ],
  "/try": [
    [
      "পিডিএফের অংশ খোঁজা",
      "Find exact PDF passage",
      "পৃষ্ঠা খুঁজে পেয়েছি",
      "Page located",
    ],
    [
      "দুটি লক্ষ্য একসঙ্গে সাজানো",
      "Combine two preparation goals",
      "তালিকা মিলেছে",
      "Lists merged",
    ],
    [
      "প্রথম পাসপোর্ট সফর",
      "Plan first passport visit",
      "কাগজ সাজানো হয়েছে",
      "Documents prepared",
    ],
    [
      "কাগজে অমিল খোঁজা",
      "Find document mismatch",
      "অমিল চিহ্নিত",
      "Mismatch identified",
    ],
    [
      "উৎসের পরিবর্তন দেখা",
      "Review a changed source",
      "পরিবর্তন দেখা হয়েছে",
      "Change reviewed",
    ],
  ],
  "/sources": [
    [
      "[ডেমো উৎস পরিবর্তন]",
      "[Demo source change]",
      "তারিখ [নমুনা] · তালিকা আবার মিলিয়ে নিন।",
      "Date [sample] · Recheck the list.",
    ],
  ],
  "/notices": [
    [
      "[ডেমো নোটিশ]",
      "[Demo notice]",
      "তারিখ [নমুনা] · প্রযোজ্যতা মিলিয়ে নিন।",
      "Date [sample] · Check applicability.",
    ],
  ],
};
export function ReportExamples({ path, bn }: { path: string; bn: boolean }) {
  const i = bn ? 0 : 1,
    t = (b: string, e: string) => (bn ? b : e),
    key =
      path === "/evaluation" ? "/try" : path === "/proof" ? "/sources" : path;
  const rows = examples[key],
    verify = path === "/verify";
  if (!useContext(DemoMode) || (!rows && !verify)) return null;
  return (
    <div className="wrap">
      <details className="jr-demo" open={verify} onCopy={copy}>
        <summary>{label[i]}</summary>
        <small>{t("নমুনার তারিখ ১৪/১২/২০২৬", "Snapshot 14/12/2026")}</small>
        {verify ? (
          <>
            <p>
              {t(
                "দাবি বাছুন। ব্যক্তিগত তথ্য নেই নিশ্চিত করে নিজে সম্মতি দিন।",
                "Choose a claim and confirm it contains no personal data before comparison.",
              )}
            </p>
            <div className="jr-links">
              {claims.map((r) => (
                <a key={r.id} href={"/verify?demo=" + r.key}>
                  {t(r.bn, r.en)}
                </a>
              ))}
            </div>
          </>
        ) : (
          <>
            {key === "/try" && (
              <strong>
                {rows.length.toLocaleString(bn ? "bn-BD" : "en-GB")}
                {t(
                  "টি কাজ সম্পন্ন · মূল্যায়নে যোগ হয়নি",
                  " of " +
                    rows.length +
                    " completed · excluded from Evaluation",
                )}
              </strong>
            )}
            {key === "/recover" && (
              <p>
                {t(
                  "শুধু প্রস্তুতি। আবেদন জমা বা অনুসরণ হয় না।",
                  "Preparation only. No submission or tracking.",
                )}
              </p>
            )}
            {rows.map((x, j) => {
              const row = tag(key + j);
              return (
                <article key={row.id}>
                  <h3>{x[i]}</h3>
                  {key === "/contact" ? (
                    <>
                      <textarea aria-label={x[i]} readOnly value={x[i + 2]} />
                      <p>
                        {t(
                          "পাঠানো হয়নি · কাল্পনিক ধাপ",
                          "Unsent · fictional timeline",
                        )}
                      </p>
                      {t("গৃহীত → যাচাই চলছে → ", "Received → Under review → ")}
                      {j === 1 || j === 3
                        ? t("সংশোধিত", "Corrected")
                        : t(
                            "অপরিবর্তিত, নতুন সুবিধার অনুরোধ",
                            "Unchanged, feature request",
                          )}
                    </>
                  ) : (
                    <p>{x[i + 2]}</p>
                  )}
                </article>
              );
            })}
          </>
        )}
      </details>
    </div>
  );
}
