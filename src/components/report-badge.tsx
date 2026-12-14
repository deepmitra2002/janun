import type { Flag } from "@/lib/report-policy";
export function CostBadge({ risk, bn }: { risk: Flag; bn: boolean }) {
  if (risk === "normal") return null;
  return (
    <strong className={"rc-risk " + risk}>
      {risk === "red"
        ? bn
          ? "অস্বাভাবিক বেশি খরচ — দালাল/অতিরিক্ত খরচের সন্দেহ · পর্যালোচনা দরকার"
          : "Unusually high cost — possible broker or extra charges · review needed"
        : bn
          ? "স্বাভাবিকের চেয়ে বেশি খরচ"
          : "Higher cost than usual"}
    </strong>
  );
}
