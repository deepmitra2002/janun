import { expect, it } from "vitest";
import data from "../public/demo-data.json";
import {
  bangla,
  citizenCopy,
  feeText,
  pastDeadline,
  latinDigits,
} from "../src/lib/citizen-text";
import { ranked, type DemoData } from "../src/lib/demo";
import { portalLink, relatedReferences } from "../src/lib/guide-links";
import { cases } from "../src/lib/reality";
import { existsSync } from "node:fs";
const catalogue = data as unknown as DemoData;
it("keeps every service reachable with localized descriptions, checklists and readable fees", () => {
  const slugs = new Set(catalogue.services.map((s) => s.slug));
  expect(slugs.size).toBe(catalogue.services.length);
  for (const original of catalogue.services) {
    const s = citizenCopy(original);
    expect(s.name_bn, s.slug).toMatch(/[ঀ-৿]/);
    expect(s.description_bn, s.slug).toMatch(/[ঀ-৿]/);
    expect(s.sources.length, s.slug).toBeGreaterThan(0);
    const portal = portalLink(s.official_url);
    if (!portal) expect(relatedReferences[s.slug], s.slug).toBeDefined();
    expect(new URL(portal || relatedReferences[s.slug][0]).protocol).toMatch(
      /^https?:$/,
    );
    for (const source of s.sources)
      expect(new URL(source.url).protocol).toMatch(/^https?:$/);
    expect(
      catalogue.categories.some((c) => c.slug === s.category),
      s.slug,
    ).toBe(true);
    for (const text of [
      ...s.documents,
      ...s.steps,
      ...s.eligibility,
      ...(s.document_update?.facts_bn || []),
    ])
      expect(bangla(text), s.slug).toMatch(/[ঀ-৿]/);
    if (s.fees?.startsWith("{"))
      for (const bn of [true, false])
        expect(feeText(s.fees, bn)).not.toMatch(/[{}_]/);
    for (const item of s.document_update?.evidence_images || [])
      if (item.startsWith("/"))
        expect(existsSync("public" + item), item).toBe(true);
  }
});
it("reads Bangladesh time, digits and date-specific notices", () => {
  expect(latinDigits("০১২৩৪৫৬৭৮৯")).toBe("0123456789");
  expect(
    pastDeadline("2026-10-25 সন্ধ্যা ৬টা", Date.parse("2026-10-25T18:00Z")),
  ).toBe(true);
  expect(pastDeadline("2026-10-25", Date.parse("2026-10-25T17:59Z"))).toBe(
    false,
  );
  expect(pastDeadline(null)).toBe(false);
});
it("returns relevant applications first", () => {
  for (const [q, slug] of Object.entries({
    "৫১তম বিসিএস": "team-tammam-job-003",
    "voter id": "team-sami-janun-id-001",
    "NID shongshodhon": "team-sami-janun-id-002",
    "জন্মনিবন্ধন সংশোধন": "team-sami-janun-cr-002",
    "jonmo nibondon": "team-sami-janun-cr-001",
    "boyosko vata": "team-deep-hsf-001",
    namjari: "e-mutation-application",
  }))
    expect(ranked(catalogue, q)[0]?.slug, q).toBe(slug);
  expect(cases("team-sami-janun-cr-001")).toEqual([
    "birthEarly",
    "birthLate",
    "birthOlder",
  ]);
});
