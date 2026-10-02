import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { SiteHeader, SiteFooter } from "@/components/SiteHeader";
import { UrlForm } from "@/components/UrlForm";
import { analyzeSource, type Report } from "@/lib/credibility.functions";

export const Route = createFileRoute("/check")({
  validateSearch: z.object({ url: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Source Credibility Checker — Credisite" },
      { name: "description", content: "Paste any website or article URL and get an explained credibility score out of 100." },
      { property: "og:title", content: "Source Credibility Checker — Credisite" },
      { property: "og:description", content: "Analyze a source and see why it scored High, Medium, or Low." },
    ],
  }),
  component: Check,
});

const levelStyle = {
  HIGH: { text: "text-high", bg: "bg-high", label: "HIGH CREDIBILITY", desc: "This source demonstrates strong credibility signals." },
  MEDIUM: { text: "text-medium", bg: "bg-medium", label: "MEDIUM CREDIBILITY", desc: "Some trustworthy characteristics, but evaluate it carefully." },
  LOW: { text: "text-low", bg: "bg-low", label: "LOW CREDIBILITY", desc: "Credibility concerns found — verify before relying on it." },
};

function Check() {
  const { url } = Route.useSearch();
  const analyze = useServerFn(analyzeSource);
  const q = useQuery({
    queryKey: ["analyze", url],
    queryFn: () => analyze({ data: { url: url! } }),
    enabled: !!url,
    retry: false,
    staleTime: 5 * 60_000,
  });
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-14">
        <h1 className="text-4xl font-semibold sm:text-5xl">Source Credibility Checker</h1>
        <p className="mt-2 text-muted-foreground">Enter a website, article, or search result URL.</p>
        <div className="mt-6"><UrlForm key={url} initial={url ?? ""} label="Analyze Source" /></div>
        {q.isFetching && <p className="mt-10 animate-pulse text-muted-foreground">Reading the page and checking signals…</p>}
        {q.error && <p className="mt-10 rounded-xl border border-low/40 bg-card p-5 text-low">{(q.error as Error).message || "Something went wrong. Try another link."}</p>}
        {q.data && !q.isFetching && <ReportView r={q.data} />}
      </main>
      <SiteFooter />
    </div>
  );
}

function ReportView({ r }: { r: Report }) {
  const s = levelStyle[r.level];
  return (
    <section className="mt-10 space-y-6">
      <div className="grid gap-6 rounded-2xl border border-border bg-card p-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="text-center sm:pr-6 sm:border-r border-border">
          <p className="text-sm text-muted-foreground">Credibility Score</p>
          <p className={`font-display text-6xl font-semibold ${s.text}`}>{r.score}<span className="text-2xl text-muted-foreground"> / 100</span></p>
          <p className={`mt-1 font-semibold tracking-wide ${s.text}`}>{s.label}</p>
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-xl">{r.title ?? r.domain}</p>
          <p className="truncate text-sm text-muted-foreground">{r.url}</p>
          <p className="mt-3">{s.desc}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full ${s.bg}`} style={{ width: `${r.score}%` }} /></div>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {r.categories.map((c) => {
          const pct = c.score / c.max;
          const bar = pct >= 0.7 ? "bg-high" : pct >= 0.45 ? "bg-medium" : "bg-low";
          return (
            <div key={c.name} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-baseline justify-between">
                <h3 className="text-lg font-semibold">{c.name}</h3>
                <span className="text-sm font-medium">{c.score}/{c.max}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className={`h-full ${bar}`} style={{ width: `${pct * 100}%` }} /></div>
              <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                {c.notes.map((n) => <li key={n}>• {n}</li>)}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground">This score is a guide based on visible signals. Always cross-check important facts with other reliable sources.</p>
    </section>
  );
}
