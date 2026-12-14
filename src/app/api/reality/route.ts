import {
  publicVisit,
  comparison,
  flag,
  mismatch,
  validMonth,
  namePattern,
  storyPattern,
} from "@/lib/report-policy";
import { documentKeys, offices } from "@/lib/report-examples";
import { applyFilledReview } from "@/lib/filled-review";
import { withResearch } from "@/lib/review-additions";
import { env } from "cloudflare:workers";
import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db-proxy";
import { experiences as table } from "../../../../db/schema";
import { portalLink } from "@/lib/guide-links";
import { baseline } from "@/server/catalogue";
import { serviceEvidence } from "@/lib/evidence";
import { areas, cases, summarize, groups } from "@/lib/reality";

import { sourceAdminAllowed } from "@/lib/source-admin";
export const dynamic = "force-dynamic";
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (status: number, detail = "Invalid report.") =>
  reply({ detail }, status);
const owner = (r: Request) =>
  sourceAdminAllowed(r, env.JANUN_SOURCE_ADMIN_EMAIL);
function official(service: string) {
  const original = (slug: string) =>
    baseline.services.find((s) => s.slug === slug)!;
  const get = (slug: string) => applyFilledReview(withResearch(original(slug)));
  const slug = groups[service as keyof typeof groups]?.[0] || service;
  const s = get(slug);
  const birthFields: Record<string, string> = {
    birth: "other_information_correction_application",
    birthDate: "date_of_birth_correction_application",
    birthEarly: "registration_within_45_days",
    birthLate: "registration_after_45_days_through_5_years",
    birthOlder: "registration_after_5_years",
  };
  const record =
    service === "birth" || service === "birthDate"
      ? get(groups.birth[2])
      : birthFields[service]
        ? get(groups.birthEarly[2])
        : s;
  let fee: number | null = null,
    time = s.processing_time;
  const schedule = original(slug).fees;
  if (birthFields[service] && schedule) {
    const amount = JSON.parse(schedule)[birthFields[service]];
    if (typeof amount === "number") fee = amount;
  }
  if (service === "passport") {
    const row = serviceEvidence(slug)?.fee_rows.find(
      (r) => r.fee_id === "PF-BD-48-5-regular",
    );
    if (row) {
      fee = Number(row.amount);
      time = row.published_delivery_period;
    }
  }
  if (service === "correction") {
    const match = s.fees?.match(
      /Visible-data correction: Tk (\d+)\/\d+\/\d+ \+ (\d+)% VAT/,
    );
    if (match) fee = Math.round((+match[1] * (100 + Number(match[2]))) / 100);
  }
  return {
    fee:
      service === "e-mutation-application"
        ? 1170
        : service === "team-deep-hsf-001"
          ? 0
          : fee,
    time:
      record.processing_time && birthFields[service]
        ? record.processing_time
        : time,
    docs: record.documents,
    slug,
    url:
      service === "passport"
        ? serviceEvidence(slug).fee_source.url
        : service === "e-mutation-application"
          ? "https://lsg-portal.land.gov.bd/vumisheba-fee"
          : service === "correction"
            ? "https://services.nidw.gov.bd/nid-pub/fees"
            : portalLink(s.official_url),
    detail: slug === service ? s.fees : null,
  };
}
export type Info = ReturnType<typeof official>;
// One-time moderation of the owner's explicitly identified audit fixture.
// Match its immutable timestamp, complete notes and pending state. No request
// parameter can select a record or change the moderation decision.
let auditChecked = false;
async function retireAuditFixture() {
  if (auditChecked) return;
  const audit = and(
    eq(table.createdAt, "2026-12-14T08:33:47.384Z"),
    eq(table.service, "birth"),
    eq(table.area, "savar"),
    eq(table.status, "pending"),
    eq(
      table.other,
      '{"office":"registrar","story":"TEST audit check - please reject, not a real visit.","cost":[50,0,0,0],"consent":true,"other":""}',
    ),
  );
  const match = await getDb().select({ id: table.id }).from(table).where(audit);
  if (match.length === 1)
    await getDb()
      .update(table)
      .set({ status: "hidden" })
      .where(and(eq(table.id, match[0].id), audit));
  auditChecked = true;
}
async function summary(service: string, area: string) {
  const info = official(service);
  const rows = await getDb()
    .select({
      month: table.month,
      service: table.service,
      area: table.area,
      outcome: table.outcome,
      other: table.other,
      amount: table.amount,
      days: table.days,
      documents: table.documents,
      createdAt: table.createdAt,
      isDemo: table.isDemo,
    })
    .from(table)
    .where(
      and(
        eq(table.service, service),
        eq(table.area, area),
        eq(table.status, "visible"),
        eq(table.isDemo, false),
      ),
    );

  return {
    info,
    real: summarize(rows, info.fee),
    reports: rows
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .flatMap((row) => {
        try {
          const p = JSON.parse(row.other);
          if (p?.publicConsent === true && p.consent === true)
            return [publicVisit(row, p)];
        } catch {
          /* Old notes were private and may be plain text. */
        }
        return [];
      }),
    demo: null,
  };
}
export type Result = Awaited<ReturnType<typeof summary>>;
const allowed = (service: string) =>
  baseline.services.some((s) => cases(s.slug).includes(service));
export async function GET(r: Request) {
  const q = new URL(r.url).searchParams,
    service = q.get("service") || "",
    area = q.get("area") || "";
  try {
    if (q.has("receipt")) {
      const id = q.get("receipt")!;
      if (!z.string().uuid().safeParse(id).success) return fail(400);
      const [item] = await getDb()
        .select({ status: table.status })
        .from(table)
        .where(and(eq(table.id, id), eq(table.isDemo, false)));
      return item ? reply({ status: item.status }) : fail(404);
    }
    if (q.has("review")) {
      if (!owner(r)) return fail(403, "Owner access required.");
      return reply(
        await getDb()
          .select()
          .from(table)
          .orderBy(
            sql`case when ${table.status}='pending' then 0 else 1 end`,
            sql`case when json_valid(${table.other}) then case json_extract(${table.other},'$.risk') when 'red' then 0 when 'amber' then 1 else 2 end else 2 end`,
            desc(table.createdAt),
          )
          .limit(50)
          .offset(Math.max(0, Number(q.get("page")) || 0) * 50),
      );
    }
    if (!allowed(service) || !areas.some((a) => a === area)) return fail(400);
    if (service === "birth" && area === "savar") await retireAuditFixture();
    return reply(await summary(service, area));
  } catch {
    return fail(503, "Reports unavailable.");
  }
}
const submission = z
  .object({
    service: z.string().refine(allowed),
    area: z.enum(areas),
    amount: z.number().int().min(0).max(1000000),
    days: z.number().int().min(0).max(3650),
    outcome: z.enum(["completed", "in-progress", "incomplete"]),
    month: z.string().refine(validMonth),
    anonymous: z.boolean(),
    displayName: z.string().trim().max(60),
    publicConsent: z.literal(true),
    confirmed: z.boolean().default(false),
    documents: z.array(z.string()).max(80),
    consent: z.literal(true),
    office: z.string().refine((v) => Object.hasOwn(offices, v)),
    story: z.string().trim().max(240).regex(storyPattern).default(""),
    cost: z.array(z.number().int().min(0).max(1000000)).length(5).optional(),
    other: z
      .string()
      .trim()
      .max(50)
      .regex(/^[\p{L}\p{M} .()/-]*$/u),
  })
  .strict();
export async function POST(r: Request) {
  if (r.headers.get("origin") !== new URL(r.url).origin)
    return fail(403, "Invalid request origin.");
  if (Number(r.headers.get("content-length")) > 12000)
    return fail(413, "Message too large.");
  let body;
  try {
    const raw = await r.text();
    if (new TextEncoder().encode(raw).length > 12000)
      return fail(413, "Message too large.");
    body = JSON.parse(raw);
  } catch {
    return fail(400);
  }
  try {
    if (new URL(r.url).searchParams.has("review")) {
      if (!owner(r)) return fail(403, "Owner access required.");
      const edit = z
        .object({
          id: z.string().uuid(),
          status: z.enum(["visible", "hidden"]),
        })
        .strict()
        .safeParse(body);
      if (!edit.success) return fail(400);
      await getDb()
        .update(table)
        .set({ status: edit.data.status })
        .where(eq(table.id, edit.data.id));
      return reply({ ok: true });
    }
    const parsed = submission.safeParse(body);
    if (!parsed.success) return fail(400);
    const data = parsed.data,
      info = official(data.service);
    const valid = [
      ...documentKeys(data.service),
      ...info.docs.map((_, i) => String(i)),
    ];
    if (
      (!data.anonymous && !namePattern.test(data.displayName)) ||
      data.documents.some((d) => !valid.includes(d)) ||
      (data.other && !data.documents.includes("other"))
    )
      return fail(400);
    data.documents = [...new Set(data.documents)];
    // Keep the existing private reviewer notes column compatible with earlier plain text.
    const {
      office,
      story,
      cost,
      consent,
      other,
      anonymous,
      displayName,
      publicConsent,
      confirmed,
      ...report
    } = data;
    const { real } = await summary(data.service, data.area);
    const reference = comparison(
      data.service,
      data.area,
      real.stats?.amount.median,
    );
    const risk = flag(data.amount, cost, info.fee, reference.mid);
    if(mismatch(data.amount,cost))return reply({error:"breakdown_mismatch",reference},409);
    if (!confirmed && risk !== "normal")
      return reply({ reference }, 409);
    const notes = JSON.stringify({
      office,
      story,
      cost,
      consent,
      other,
      anonymous,
      publicConsent,
      displayName: anonymous ? "" : displayName,
      risk,
      mismatch: mismatch(data.amount, cost),
    });
    const id = crypto.randomUUID();
    await getDb()
      .insert(table)
      .values({
        ...report,
        other: notes,
        status: "pending",
        id,
        createdAt: new Date().toISOString(),
      });
    return reply({ id, status: "pending" }, 201);
  } catch {
    return fail(503, "Could not save report.");
  }
}
