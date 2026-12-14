import { relatedReferences } from "@/lib/guide-links";
export function GuideReference({ slug, bn }: { slug: string; bn: boolean }) {
  const ref = relatedReferences[slug];
  if (!ref) return null;
  return (
    <section className="panel">
      <h2>{bn ? "প্রাসঙ্গিক সরকারি তথ্য" : "Related official reference"}</h2>
      <p>
        {bn
          ? "এই সেবার সরাসরি আবেদন লিংক নিশ্চিত করা যায়নি। নিচের উৎসে প্রাসঙ্গিক তথ্য আছে। আবেদন চালু আছে কি না সর্বশেষ বিজ্ঞপ্তিতে মিলিয়ে নিন।"
          : "The direct application link is unconfirmed. This reference gives background. Check the latest notice for current availability."}
      </p>
      <a className="text-link" href={ref[0]} target="_blank" rel="noreferrer">
        {ref[bn ? 2 : 1]} ↗
      </a>
    </section>
  );
}
