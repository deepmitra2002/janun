import assert from "node:assert/strict";
import test from "node:test";
import snapshot from "../../public/demo-data.json" with { type: "json" };
import { catalogue, topicNames, load, missing } from "../src/catalogue.ts";
import { search, closest, topicFilter } from "../src/search.ts";
import { feeClaim, amounts } from "../src/fees.ts";

const { services, categories, map } = catalogue(snapshot);
test("the public projection has the citizen counts and no internal metadata", () => {
  assert.equal(services.length, 270);
  assert.equal(categories.length, 13);
  assert.equal(
    categories.reduce((sum, c) => sum + c.count, 0),
    270,
  );
  assert.ok(!map.has("team-tammam-sch-006"));
  assert.doesNotMatch(
    JSON.stringify(services),
    /"(raw_fields|owner|notes|team_records|search_text|document_update|local_preview)"|team research/i,
  );
  for (const row of services) {
    assert.ok(
      row.sources.length &&
        row.verification_status &&
        row.scope &&
        row.conflicts.length,
    );
    assert.ok(row.sources.every((s) => /^https?:/.test(s.url)));
  }
  assert.throws(() => catalogue({ services: [] }));
});
test("bilingual and transliterated primary matches", () => {
  for (const [q, slug] of Object.entries({
    "jonmo nibondhon": "team-sami-janun-cr-001",
    "jonmo nibondhon correction fee koto?":
      "birth-death-published-fee-schedule",
    "express passport fee": "team-nafiew-janun-pass-001",
    পাসপোর্ট: "team-nafiew-janun-pass-001",
    নামজারি: "e-mutation-application",
    "jomi namjari korte total koto taka lagbe?": "e-mutation-application",
    এনআইডি: "team-sami-janun-id-002",
    "family card": "family-card",
    "krishok card": "krishok-card",
    tcb: "tcb-smart-family-card",
  })) {
    assert.ok(topicFilter(topicNames)(q), q);
    assert.equal(search(services, q)[0].slug, slug);
  }
  assert.equal(closest(services, "unknown").length, 3);
  assert.equal(search(services, "passport", "passport", 1).length, 1);
  assert.equal(topicFilter(topicNames)("my password is secret"), false);
});
test("fee decisions use denominations and retain uncertainty", () => {
  const passport = map.get("team-nafiew-janun-pass-001");
  assert.equal(feeClaim(passport, 4025).verdict, "supported");
  assert.equal(feeClaim(passport, 1000).verdict, "contradicted");
  assert.equal(feeClaim(passport, 1000).difference_bdt, -3025);
  for (const n of [5, 10, 48, 64, 21])
    assert.notEqual(feeClaim(passport, n).verdict, "supported");
  assert.equal(
    feeClaim(map.get("birth-death-published-fee-schedule"), 500).verdict,
    "contradicted",
  );
  assert.equal(
    feeClaim(map.get("team-sami-janun-cr-002"), 50).verdict,
    "cannot_verify",
  );
  assert.equal(
    feeClaim(map.get("land-mutation-fees"), 20).verdict,
    "cannot_verify",
  );
  for (const fee of [
    missing,
    "Tk 200/300 + 15% VAT",
    "2026 within 20 days",
    "free",
    "USD 200",
  ])
    assert.deepEqual(amounts(fee), []);
});
test("binding failures fall back without poisoning the live cache", async (t) => {
  for (const APP of [
    undefined,
    {
      fetch: async () => {
        throw new Error("offline");
      },
    },
    { fetch: async () => Response.json(snapshot, { status: 503 }) },
    { fetch: async () => new Response("bad JSON") },
    { fetch: async () => Response.json({ services: [] }) },
    { fetch: async () => Response.json({ services: [{}] }) },
  ]) {
    const result = await load({ APP });
    assert.equal(result.source, "bundled");
    assert.equal(result.data.services.length, 270);
  }
  const fetch = t.mock.fn(async () =>
    Response.json({
      ...snapshot,
      services: [...snapshot.services, { slug: "private" }],
    }),
  );
  const env = { APP: { fetch } };
  assert.equal((await load(env)).source, "live");
  assert.equal((await load(env)).data.services.length, 270);
  assert.equal(fetch.mock.callCount(), 1);
  const [url, init] = fetch.mock.calls[0].arguments;
  assert.equal(url, "https://janun-citizen/demo-data.json");
  assert.equal(init.redirect, "manual");
  assert.equal(init.headers["User-Agent"], "janun-mcp/1.0");
});
