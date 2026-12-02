import { createFileRoute, Link } from "@tanstack/react-router";
import { Page } from "@/components/SiteHeader";
import { levelStyle } from "@/components/ReportView";
import { fmtDate, useHistory } from "@/lib/history";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Credisite" }, { name: "description", content: "Your source-checking activity at a glance." }, { property: "og:title", content: "Dashboard — Credisite" }, { property: "og:description", content: "Track how many sources you've checked and their credibility." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { list } = useHistory();
  const count = (l: string) => list.filter((r) => r.level === l).length;
  const stats = [
    { label: "Sources Checked", value: list.length, cls: "text-primary" },
    { label: "High Credibility", value: count("HIGH"), cls: "text-high" },
    { label: "Needs Verification", value: count("MEDIUM"), cls: "text-medium" },
    { label: "Low Credibility", value: count("LOW"), cls: "text-low" },
  ];
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const key = d.toDateString();
    return { label: d.toLocaleDateString("en-US", { weekday: "short" }), n: list.filter((r) => new Date(r.analyzedAt).toDateString() === key).length };
  });
  const max = Math.max(1, ...days.map((d) => d.n));
  return (
    <Page>
      <h1 className="text-4xl font-semibold">Welcome back!</h1>
      <p className="mt-2 text-muted-foreground">Here's your research activity on this device.</p>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className={`mt-1 font-display text-4xl font-semibold ${s.cls}`}>{s.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-xl font-semibold">Fact-checking activity</h2>
          <p className="text-sm text-muted-foreground">Sources checked, last 7 days</p>
          <div className="mt-6 flex h-36 items-end gap-2">
            {days.map((d, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs text-muted-foreground">{d.n || ""}</span>
                <div className="w-full rounded-t-md bg-primary/80" style={{ height: `${(d.n / max) * 100}%`, minHeight: 3 }} />
                <span className="text-xs text-muted-foreground">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Recent analyses</h2><Link to="/history" className="text-sm text-primary">View all</Link></div>
          <div className="mt-4 divide-y divide-border">
            {!list.length && <p className="py-6 text-muted-foreground">Nothing yet. <Link to="/check" className="text-primary underline">Check a source</Link> to get started.</p>}
            {list.slice(0, 5).map((r) => (
              <Link key={r.id} to="/report/$id" params={{ id: r.id }} className="flex items-center justify-between gap-3 py-3 hover:text-primary">
                <div className="min-w-0"><p className="truncate font-medium">{r.title ?? r.domain}</p><p className="text-xs text-muted-foreground">{r.domain} · {fmtDate(r.analyzedAt)}</p></div>
                <span className={`shrink-0 text-sm font-semibold ${levelStyle[r.level].text}`}>{r.score}/100</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6 rounded-xl border-2 border-primary/30 bg-secondary p-6">
        <h2 className="text-2xl font-semibold">Improve Your Research Skills</h2>
        <p className="mt-1 text-muted-foreground">Learn six quick checks you can do on any source.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {["Check the Author", "Check the Evidence", "Check the Date", "Check Other Sources", "Check the Website", "Watch for Bias"].map((t) => (
            <Link key={t} to="/guide" className="rounded-md border border-border bg-card px-3 py-1.5 text-sm hover:bg-muted">{t}</Link>
          ))}
        </div>
      </div>
    </Page>
  );
}
