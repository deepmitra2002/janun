import { it, expect, vi } from "vitest";
import { examples } from "../src/server/reality-demo";
import { summarize, monthNow } from "../src/lib/reality";
import { GET, POST, type Result } from "../src/app/api/reality/route";
const values = vi.fn();
vi.mock("../src/db-proxy", () => ({
  getDb: () => ({
    select: () => ({ from: () => ({ where: async () => [] }) }),
    insert: () => ({ values }),
  }),
}));
const origin = "https://test.example",
  path = origin + "/api/reality";
const send = (body: unknown, from = origin) =>
  POST(
    new Request(path, {
      method: "POST",
      headers: { origin: from },
      body: JSON.stringify(body),
    }),
  );
it("separates examples and applies suppression, widening and medians", () => {
  const demo = examples("birth", 50, "savar", true);
  expect(summarize(demo,50).n).toBe(0);
  const rows=demo.map(row=>({...row,isDemo:false,is_demo:false}));
  expect(demo.every((r) => r.isDemo && r.is_demo)).toBe(true);
  expect(examples("birth", 50, "savar", false)).toEqual([]);
  expect(summarize(rows.slice(0, 2), 50).stats).toBeNull();
  expect(summarize(rows, 50, Date.parse(rows[0].createdAt))).toMatchObject({
    n: 12,
    all: false,
    stats: {
      amount: { median: 100 },
      days: { median: 10 },

      count: 5,
      max: 500,
    },
  });
  expect(summarize(rows, 50, Date.parse(rows[0].createdAt) + 100 * 86400000).all).toBe(true);
});
it("uses catalogue fees for distinct cases", async () => {
  for (const [k, v] of Object.entries({
    birth: 50,
    birthDate: 100,
    birthEarly: 0,
    birthLate: 25,
    birthOlder: 50,
    passport: 4025,
    correction: 230,
    newNid: null,
  })) {
    const r = await GET(new Request(path + "?area=savar&service=" + k));
    expect(((await r.json()) as Result).info.fee).toBe(v);
  }
});
it("validates anonymous submissions and restricts review", async () => {
  const body = {
    service: "birth",
    area: "savar",
    amount: 50,
    days: 9, anonymous:true,displayName:"",publicConsent:true,office:"registrar",consent:true,
    documents: ["NID", "SSC"],
    month: monthNow(),
    other: "",
    outcome: "completed",
  };
  expect((await send(body)).status).toBe(201);
  expect(values).toHaveBeenCalledWith(expect.objectContaining({amount:50,status:"pending",other:expect.stringContaining('"consent":true')}));
  expect((await send(body, "https://foreign.example")).status).toBe(403);
  for (const bad of [
    {days:-1},{consent:false},{story:"01700000000"},{office:"invented"},{cost:[30,30,0,0]},
    { other: "<script>" },
    { phone: "123" },
    { isDemo: true },
    { is_demo:true },{month:""},
    { documents: ["invented"] },
  ])
    expect((await send({ ...body, ...bad })).status).toBe(400);
  expect((await GET(new Request(path + "?review=1"))).status).toBe(403);
});
it("does not seed land, education or welfare reports", async () => {
  for (const service of [
    "land-mutation-fees",
    "e-mutation-application",
    "team-tammam-sch-001",
    "team-deep-hsf-001",
  ]) {
    const r = await GET(new Request(path + "?area=savar&service=" + service));
    expect(await r.json()).toMatchObject({
      demo: null,
      real: { n: 0, stats: null },
    });
  }
});
