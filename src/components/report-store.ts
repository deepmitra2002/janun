"use client";
import { useEffect, useState } from "react";
import { forCell } from "@/lib/report-examples";
import { monthNow } from "@/lib/reality";
import type { Visit } from "@/lib/report-policy";
const key = "janun-demo-visits-v1";
function read(): Visit[] {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}
export function saveDemo(row?: Visit) {
  if (row) sessionStorage.setItem(key, JSON.stringify([row, ...read()]));
  else sessionStorage.removeItem(key);
  window.dispatchEvent(new Event(key));
}
export function useVisits(service: string, area: string) {
  const [saved, set] = useState<Visit[]>([]);
  useEffect(() => {
    const refresh = () => set(read());
    refresh();
    window.addEventListener(key, refresh);
    window.addEventListener("storage", refresh);
    const timer = setInterval(refresh, 60000);
    return () => {
      clearInterval(timer);
      window.removeEventListener(key, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const added = saved.filter((r) => r.service === service && r.area === area);
  const all: Visit[] = [...added, ...forCell(service, area)];
  return { added, all, current: all.filter((r) => r.month <= monthNow()) };
}
