import { useEffect, useState } from "react";
import type { Report } from "./credibility.functions";

const KEY = "credisite-history-v1";
const EVT = "credisite-history";

export function readHistory(): Report[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function saveReport(r: Report) {
  const list = [r, ...readHistory().filter((x) => x.id !== r.id)].slice(0, 100);
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVT));
}
export function clearHistory() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVT));
}
export function useHistory() {
  const [list, setList] = useState<Report[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const load = () => { setList(readHistory()); setReady(true); };
    load();
    window.addEventListener(EVT, load);
    return () => window.removeEventListener(EVT, load);
  }, []);
  return { list, ready };
}
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
