import { monthNow } from "./reality";
import { forCell, median } from "./report-examples";
export const lastYear = () => Number(monthNow().slice(0, 4)) + 1;
export const validMonth = (v: string) =>
  /^20\d\d-(0[1-9]|1[012])$/.test(v) &&
  v >= "2020-01" &&
  v <= lastYear() + "-12";
export const namePattern = /^(?=.*\p{L})[\p{L}\p{M} .’'-]+$/u;
export const storyPattern = /^[\p{L}\p{M} .,!?।’'-]*$/u;
export type Flag = "red" | "amber" | "normal";
export function flag(
  amount: number,
  cost: number[] | undefined,
  fee: number | null,
  mid: number | null,
): Flag {
  if (
    (mid !== null && amount > 3 * mid) ||
    ((cost?.[3] || 0) + (cost?.[4] || 0)) * 2 > amount
  )
    return "red";
  if (mid !== null ? amount > 2 * mid : fee !== null && amount > fee + 1000)
    return "amber";
  return "normal";
}
export const mismatch = (amount: number, cost?: number[]) =>
  !!cost?.length && cost.reduce((a, b) => a + b, 0) !== amount;
export type Visit = {
  service: string;
  area: string;
  month: string;
  days: number;
  amount: number;
  office: string;
  documents: string[];
  outcome: string;
  name: string[];
  story: string[];
  cost: number[];
  risk?: Flag;
};
export function comparison(
  service: string,
  area: string,
  real?: number,
  examples: Visit[] = forCell(service, area),
) {
  const current = examples.filter((x) => x.month <= monthNow());
  return {
    mid: real ?? (current.length ? median("amount", current) : null),
    sample: real == null && current.length > 0,
  };
}
export function publicVisit(
  row: Pick<
    Visit,
    "service" | "area" | "month" | "days" | "amount" | "documents" | "outcome"
  >,
  p: {
    anonymous: boolean;
    displayName: string;
    office: string;
    story: string;
    cost?: number[];
    risk: Flag;
  },
): Visit {
  const { service, area, month, days, amount, documents, outcome } = row;
  return {
    service,
    area,
    month,
    days,
    amount,
    documents,
    outcome:
      outcome === "incomplete"
        ? "no"
        : outcome === "in-progress"
          ? "ongoing"
          : outcome,
    name: p.anonymous
      ? ["নাম প্রকাশে অনিচ্ছুক", "Anonymous"]
      : [p.displayName, p.displayName],
    story: [p.story, p.story],
    office: p.office,
    cost: p.cost || [],
    risk: p.risk,
  };
}
