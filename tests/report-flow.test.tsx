import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import { it, expect, vi } from "vitest";
import { GET, POST, type Result } from "../src/app/api/reality/route";
import {
  flag,
  lastYear,
  validMonth,
  comparison,
} from "../src/lib/report-policy";
import { monthNow } from "../src/lib/reality";
import { env } from "./fixtures/cloudflare-workers";
const sqlite = new DatabaseSync(":memory:");
sqlite.exec(readFileSync("drizzle/0008_reality_reports.sql", "utf8"));
const db = drizzle(async (sql, args, method) => {
  const stmt = sqlite.prepare(sql);
  if (method === "run") {
    stmt.run(...args);
    return { rows: [] };
  }
  return { rows: stmt.all(...args).map((row) => Object.values(row)) };
});
vi.mock("../src/db-proxy", () => ({ getDb: () => db }));
const origin = "https://janun.test",
  path = origin + "/api/reality";
const headers = {
  origin,
  "oai-authenticated-user-id": "tester",
  "oai-authenticated-user-email": "local@example.test",
};
const body = {
  service: "birth",
  area: "savar",
  month: monthNow(),
  documents: ["NID"],
  outcome: "completed",
  days: 7,
  amount: 150,
  displayName: "রহিম",
  anonymous: false,
  story: "সহজ ছিল",
  consent: true,
  publicConsent: true,
  other: "",
  office: "registrar",
};
const send = (data: unknown, review = false) =>
  POST(
    new Request(path + (review ? "?review=1" : ""), {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    }),
  );
const read = async () =>
  (await (
    await GET(new Request(path + "?service=birth&area=savar"))
  ).json()) as Result;
it("uses strict thresholds and the next calendar year", () => {
  expect([200, 201, 300, 301].map((x) => flag(x, undefined, 50, 100))).toEqual([
    "normal",
    "amber",
    "amber",
    "red",
  ]);
  expect(flag(450, [50, 0, 0, 0, 400], 50, 400)).toBe("red");
  expect(flag(1051, undefined, 50, null)).toBe("amber");
  expect(comparison("birth", "savar", 175)).toEqual({
    mid: 175,
    sample: false,
  });
  expect(validMonth(lastYear() + "-12")).toBe(true);
  expect(validMonth(lastYear() + 1 + "-01")).toBe(false);
});
it("persists pending receipts, prioritizes red, publishes only consented fields and excludes future visits", async () => {
  env.JANUN_SOURCE_ADMIN_EMAIL = headers["oai-authenticated-user-email"];
  for (const patch of [
    { displayName: "রহিম০১৭" },
    { story: "1234567" },
    { displayName: "" },
    { publicConsent: false },
  ])
    expect((await send({ ...body, ...patch })).status).toBe(400);
  for (const patch of [{ amount: 50000 }, { cost: [50, 0, 0, 0, 0] }])
    expect((await send({ ...body, ...patch })).status).toBe(409);
  const receipt = (await (await send(body)).json()) as { id: string };
  expect(receipt.id).toBeTruthy();
  const status = async () =>
    await (await GET(new Request(path + "?receipt=" + receipt.id))).json();
  expect(await status()).toEqual({ status: "pending" });
  expect((await read()).reports).toHaveLength(0);
  const high = (await (
    await send({
      ...body,
      amount: 50000,
      confirmed: true,
      anonymous: true,
      month: lastYear() + "-01",
    })
  ).json()) as { id: string };
  const queue = (await (
    await GET(new Request(path + "?review=1", { headers }))
  ).json()) as { id: string; other: string }[];
  expect(queue[0].id).toBe(high.id);
  expect(queue[0].other).not.toContain("রহিম");
  for (const id of [high.id, receipt.id])
    expect((await send({ id, status: "visible" }, true)).status).toBe(200);
  expect(await status()).toEqual({ status: "visible" });
  const result = await read();
  expect(result.real.n).toBe(1);
  expect(result.reports).toHaveLength(2);
  expect(result.reports.some((v) => v.name[0] === "রহিম")).toBe(true);
  expect(
    result.reports.some(
      (v) => v.name[0] === "নাম প্রকাশে অনিচ্ছুক" && v.risk === "red",
    ),
  ).toBe(true);
  expect(JSON.stringify(result)).not.toContain(receipt.id);
  await send({ id: receipt.id, status: "hidden" }, true);
  expect((await read()).real.n).toBe(0);
});
