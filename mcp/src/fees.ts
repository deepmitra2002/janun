import type { Service } from "./catalogue.ts";

// Parse only explicit BDT denominations. Dates, percentages, page counts and
// numbers in a field name are never independent evidence of a fee.
export function amounts(fee: string): number[] {
  const s = fee.replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x9e6));
  if (s.startsWith("{")) {
    try {
      const record = JSON.parse(s);
      return Object.entries(record)
        .filter(
          ([key, v]) =>
            typeof v === "number" &&
            (record.currency === "BDT" || key.endsWith("_bdt")),
        )
        .map(([, v]) => Number(v));
    } catch {
      return [];
    }
  }
  if (
    /%|USD|\$|per cent|আগের বছর|previously|\d\s*[-–/]\s*\d|\d\s*(?:থেকে|to)\s*\d/i.test(
      s,
    )
  )
    return [];
  const nums: number[] = [];
  const pattern =
    /(?:৳|\bBDT\b|\bTk\.?)\s*([\d,]+(?:\.\d+)?)(?![\d,])|(?<![\d,.])([\d,]+(?:\.\d+)?)\s*(?:টাকা|BDT\b|Tk\b)/gi;
  for (const match of s.matchAll(pattern)) {
    const n = (match[1] || match[2]).replace(/,$/, "");
    if (/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(n))
      nums.push(Number(n.replaceAll(",", "")));
  }
  return [...new Set(nums)];
}
export function feeClaim(s: Service, claim: number) {
  const values = amounts(s.fees).sort(
    (a, b) => Math.abs(claim - a) - Math.abs(claim - b) || a - b,
  );
  const partial =
    /DCR|নোটিশ ফি|কোর্ট ফি|প্রাথমিক ফি|per item|additional|\+|হার নির্ধারিত/i.test(
      s.fees,
    );
  const nearest = values[0];
  const verdict =
    !values.length || partial || !s.sources.length
      ? "cannot_verify"
      : values.includes(claim)
        ? "supported"
        : "contradicted";
  return {
    verdict,
    claimed_amount_bdt: claim,
    published_fee: s.fees,
    amounts_bdt: values,
    difference_bdt:
      verdict === "cannot_verify" ? null : Number((claim - nearest).toFixed(2)),
    compared_amount_bdt: verdict === "cannot_verify" ? null : nearest,
    interpretation:
      verdict === "cannot_verify"
        ? "No unambiguous comparable BDT fee. Confirm with the issuing office."
        : "Claim minus closest listed amount. A match covers one listed option only. Check all conditions and dates.",
    verification_status: s.verification_status,
  };
}
