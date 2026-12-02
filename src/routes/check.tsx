import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { z } from "zod";
import { Page } from "@/components/SiteHeader";
import { UrlForm } from "@/components/UrlForm";
import { ReportView } from "@/components/ReportView";
import { analyzeSource } from "@/lib/credibility.functions";
import { saveReport } from "@/lib/history";

export const Route = createFileRoute("/check")({
  validateSearch: z.object({ url: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Source Credibility Checker — Credisite" },
      { name: "description", content: "Paste any website or article URL and get an explained credibility score out of 100." },
      { property: "og:title", content: "Source Credibility Checker — Credisite" },
      { property: "og:description", content: "Analyze a source and see why it scored High, Medium, or Low." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Check,
});

const samples = ["https://www.who.int/news-room/fact-sheets/detail/climate-change-and-health", "https://en.wikipedia.org/wiki/Fact-checking", "https://www.theonion.com"];

function Check() {
  const { url } = Route.useSearch();
  const analyze = useServerFn(analyzeSource);
  const q = useQuery({ queryKey: ["analyze", url], queryFn: () => analyze({ data: { url: url! } }), enabled: !!url, retry: false, staleTime: 5 * 60_000 });
  useEffect(() => { if (q.data) saveReport(q.data); }, [q.data]);
  return (
    <Page>
      <h1 className="text-4xl font-semibold sm:text-5xl">Source Credibility Checker</h1>
      <p className="mt-2 text-lg text-muted-foreground">Enter a website URL, article URL, or search result URL.</p>
      <div className="mt-6"><UrlForm key={url} initial={url ?? ""} label="Analyze Source" /></div>
      {!url && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Try an example:</span>
          {samples.map((s) => <Link key={s} to="/check" search={{ url: s }} className="rounded-md border border-border bg-card px-2.5 py-1 hover:bg-muted">{new URL(s).hostname.replace("www.", "")}</Link>)}
        </div>
      )}
      <div className="mt-10">
        {q.isFetching && <p className="animate-pulse text-lg text-muted-foreground">Reading the page and checking credibility signals…</p>}
        {q.error && !q.isFetching && <p className="rounded-xl border border-low/40 bg-card p-5 text-low">{(q.error as Error).message || "Something went wrong. Try another link."}</p>}
        {q.data && !q.isFetching && <ReportView r={q.data} />}
      </div>
    </Page>
  );
}
