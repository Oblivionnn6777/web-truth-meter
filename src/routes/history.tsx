import { createFileRoute, Link } from "@tanstack/react-router";
import { Page } from "@/components/SiteHeader";
import { levelStyle } from "@/components/ReportView";
import { clearHistory, fmtDate, useHistory } from "@/lib/history";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [{ title: "Search History — Credisite" }, { name: "description", content: "Sources you've analyzed with Credisite." }, { property: "og:title", content: "Search History — Credisite" }, { property: "og:description", content: "Revisit your previous credibility reports." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: History,
});

function History() {
  const { list, ready } = useHistory();
  return (
    <Page>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold">Search History</h1>
          <p className="mt-2 text-muted-foreground">Sources you've checked on this device. Click one to see the full report.</p>
        </div>
        {list.length > 0 && <button onClick={() => confirm("Clear all history?") && clearHistory()} className="rounded-md border border-border px-3 py-2 text-sm hover:bg-muted">Clear history</button>}
      </div>
      <div className="mt-8 space-y-3">
        {ready && !list.length && (
          <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
            No sources checked yet. <Link to="/check" className="font-medium text-primary underline">Check your first source</Link>
          </div>
        )}
        {list.map((r) => {
          const s = levelStyle[r.level];
          return (
            <Link key={r.id} to="/report/$id" params={{ id: r.id }} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="truncate font-display text-lg">{r.title ?? r.domain}</p>
                <p className="text-sm text-muted-foreground">{r.domain} · Analyzed: {fmtDate(r.analyzedAt)}</p>
              </div>
              <p className={`shrink-0 font-semibold ${s.text}`}>{s.dot} {s.short} Credibility — {r.score}/100</p>
            </Link>
          );
        })}
      </div>
    </Page>
  );
}
