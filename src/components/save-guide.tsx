"use client";
import { useState } from "react";
import { Bookmark, Check } from "lucide-react";
import type { Detail } from "@/lib/api";
import Link from "./native-link";
import { useLanguage } from "./shell";
export function SaveGuide({ service }: { service: Detail }) {
  const { bn } = useLanguage();
  const [state, set] = useState<"idle" | "saved" | "updated" | "failed">(() => {
    try {
      return typeof window !== "undefined" &&
        JSON.parse(localStorage.getItem("janun-guides") || "{}")[service.slug]
        ? "saved"
        : "idle";
    } catch {
      return "failed";
    }
  });
  function save() {
    try {
      const guides = JSON.parse(localStorage.getItem("janun-guides") || "{}");
      if (!guides || Array.isArray(guides) || typeof guides !== "object")
        throw Error();
      guides[service.slug] = { service, savedAt: new Date().toISOString() };
      localStorage.setItem("janun-guides", JSON.stringify(guides));
      set("updated");
    } catch {
      set("failed");
    }
  }
  const saved = state === "updated" || state === "saved";
  return (
    <>
      <button type="button" className="button dark" onClick={save}>
        {saved ? <Check size={17} /> : <Bookmark size={17} />}
        {saved
          ? bn
            ? "কপি হালনাগাদ করুন"
            : "Update copy"
          : bn
            ? "সংরক্ষণ করুন"
            : "Save guide"}
      </button>
      {saved && (
        <Link href="/saved">
          {bn ? "সংরক্ষিত গাইড দেখুন" : "View saved guides"} →
        </Link>
      )}
      {state === "updated" && (
        <span role="status">
          {bn ? "এই ব্রাউজারে রাখা হয়েছে।" : "Saved in this browser."}
        </span>
      )}
      {state === "failed" && (
        <span role="alert">
          {bn
            ? "ব্রাউজারে জায়গা বা সংরক্ষণের অনুমতি পরীক্ষা করুন।"
            : "Check browser storage and permissions."}
        </span>
      )}
    </>
  );
}
