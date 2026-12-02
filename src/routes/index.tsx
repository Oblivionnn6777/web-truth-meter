import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/SiteHeader";
import { UrlForm } from "@/components/UrlForm";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Credisite — Search with Sight, Find What's Right!" },
      { name: "description", content: "Check if a website or article is credible before you cite it. Built for students, teachers and researchers." },
      { property: "og:title", content: "Credisite — Check your sources" },
      { property: "og:description", content: "Paste a link and get a clear, explained credibility score." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const levels = [
  { tone: "bg-high", label: "High credibility", text: "Strong signals: known publisher, named author, cited evidence." },
  { tone: "bg-medium", label: "Medium credibility", text: "Some trustworthy traits — evaluate carefully before citing." },
  { tone: "bg-low", label: "Low credibility", text: "Concerns found — verify with other sources first." },
];

function Index() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="paper-grid border-b border-border">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center sm:py-28">
          <h1 className="font-brand text-7xl font-extrabold leading-none text-primary sm:text-8xl">Credisite</h1>
          <p className="mt-5 font-display text-2xl italic text-accent sm:text-3xl">Search with Sight, Find What's Right!</p>
          <p className="mx-auto mt-5 max-w-xl text-xl font-medium text-muted-foreground">
            Check your sources. Understand your information. Research with confidence.
          </p>
          <div className="mx-auto mt-10 max-w-2xl text-left">
            <p className="mb-2 text-sm font-medium">Paste a website URL or article link</p>
            <UrlForm />
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/check" className="motion-button rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground hover:bg-primary/90">Check a Source</Link>
            <Link to="/guide" className="motion-button rounded-lg border border-border bg-card px-5 py-3 font-medium hover:bg-muted">Learn How It Works</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-3xl font-semibold">Every result comes with reasons</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">No mystery verdicts. Credisite scores five things you can check yourself, then shows you exactly what it found.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {levels.map((l) => (
            <div key={l.label} className="rounded-xl border border-border bg-card p-6">
              <span className={`inline-block size-3 rounded-full ${l.tone}`} />
              <h3 className="mt-3 text-xl font-semibold">{l.label}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{l.text}</p>
            </div>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
