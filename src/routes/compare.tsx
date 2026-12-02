import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Page } from "@/components/SiteHeader";
import { levelStyle } from "@/components/ReportView";
import { analyzeSource, type Report } from "@/lib/credibility.functions";
import { saveReport } from "@/lib/history";

export const Route = createFileRoute("/compare")({
  head: () => ({ meta: [{ title: "Compare Sources — Credisite" }, { name: "description", content: "Compare the credibility of up to four sources side by side." }, { property: "og:title", content: "Compare Sources — Credisite" }, { property: "og:description", content: "See why different sources have different levels of reliability." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Compare,
});

type Row = { url: string; report?: Report; error?: string };

function Compare() {
  const analyze = useServerFn(analyzeSource);
  const [urls, setUrls] = useState(["", "", ""]);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = urls.map((u) => u.trim()).filter(Boolean);
    if (list.length < 2) return;
    setBusy(true);
    setRows(list.map((url) => ({ url })));
    const out = await Promise.all(list.map(async (url) => {
      try { const report = await analyze({ data: { url } }); saveReport(report); return { url, report }; }
      catch (err) { return { url, error: (err as Error).message || "Couldn't analyze" }; }
    }));
    setRows(out); setBusy(false);
  };
  const letter = (i: number) => String.fromCharCode(65 + i);
  return (
    <Page>
      <h1 className="text-4xl font-semibold">Compare Sources</h1>
      <p className="mt-2 text-muted-foreground">Enter 2–4 links about the same topic to see why their reliability differs.</p>
      <form onSubmit={run} className="mt-6 space-y-3">
        {urls.map((u, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-20 shrink-0 text-sm font-medium">Source {letter(i)}</span>
            <input value={u} onChange={(e) => setUrls(urls.map((x, j) => (j === i ? e.target.value : x)))} placeholder="https://..." className="flex-1 rounded-lg border border-input bg-card px-4 py-2.5 outline-none focus:border-ring" />
          </div>
        ))}
        <div className="flex gap-2 pt-1">
          {urls.length < 4 && <button type="button" onClick={() => setUrls([...urls, ""])} className="rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-muted">+ Add source</button>}
          <button disabled={busy} className="rounded-lg bg-accent px-6 py-2.5 font-semibold text-accent-foreground disabled:opacity-60">{busy ? "Comparing…" : "Compare Sources"}</button>
        </div>
      </form>
      {rows.length > 0 && (
        <div className="mt-10 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-left">
            <thead className="border-b border-border bg-muted text-sm"><tr>{["Source", "Credibility", "Score", "Evidence", "Bias", "References"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-border">
              {rows.map((r, i) => (
                <tr key={i}>
                  <td className="max-w-[240px] px-4 py-3"><p className="font-medium">Source {letter(i)}</p><p className="truncate text-xs text-muted-foreground">{r.report?.domain ?? r.url}</p></td>
                  {r.report ? (<>
                    <td className={`px-4 py-3 font-semibold ${levelStyle[r.report.level].text}`}>{levelStyle[r.report.level].dot} {levelStyle[r.report.level].short}</td>
                    <td className="px-4 py-3">{r.report.score}/100</td>
                    <td className="px-4 py-3">{r.report.summary.evidence}</td>
                    <td className="px-4 py-3">{r.report.summary.bias}</td>
                    <td className="px-4 py-3">{r.report.summary.references}</td>
                  </>) : <td colSpan={5} className="px-4 py-3 text-muted-foreground">{r.error ?? "Analyzing…"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.some((r) => r.report) && !busy && (
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <span className="text-muted-foreground">Full reports:</span>
          {rows.map((r, i) => r.report && <Link key={i} to="/report/$id" params={{ id: r.report.id }} className="text-primary underline">Source {letter(i)}</Link>)}
        </div>
      )}
    </Page>
  );
}
