import { Link } from "@tanstack/react-router";
import type { Report, DisinfoCheck } from "@/lib/credibility.functions";
import { fmtDate } from "@/lib/history";

export const levelStyle = {
  HIGH: { text: "text-high", bg: "bg-high", dot: "🟢", label: "HIGH CREDIBILITY", short: "High", desc: "This source demonstrates strong credibility signals." },
  MEDIUM: { text: "text-medium", bg: "bg-medium", dot: "🟡", label: "MEDIUM CREDIBILITY", short: "Medium", desc: "Some trustworthy characteristics, but evaluate it carefully." },
  LOW: { text: "text-low", bg: "bg-low", dot: "🔴", label: "LOW CREDIBILITY", short: "Low", desc: "Credibility concerns found — verify before relying on it." },
};

const statusStyle: Record<DisinfoCheck["status"], string> = {
  "Verified / Supported": "border-high/40 text-high",
  "Needs Verification": "border-medium/50 text-medium",
  "Potentially Misleading": "border-low/40 text-low",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function ScoreRing({ score, level, size = 140 }: { score: number; level: Report["level"]; size?: number }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={levelStyle[level].text} role="img" aria-label={`Score ${score} out of 100`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-muted)" strokeWidth="10" />
      <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} transform="rotate(-90 60 60)" />
      <text x="60" y="66" textAnchor="middle" className="fill-foreground font-display" fontSize="30" fontWeight="600">{score}</text>
      <text x="60" y="84" textAnchor="middle" className="fill-muted-foreground" fontSize="10">/ 100</text>
    </svg>
  );
}

export function ReportView({ r }: { r: Report }) {
  const s = levelStyle[r.level];
  return (
    <div className="space-y-6">
      <div className="grid gap-6 rounded-2xl border border-border bg-card p-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="flex flex-col items-center sm:border-r sm:border-border sm:pr-8">
          <p className="text-sm text-muted-foreground">Credibility Score</p>
          <ScoreRing score={r.score} level={r.level} />
          <p className={`font-semibold tracking-wide ${s.text}`}>{s.dot} {s.label}</p>
        </div>
        <div className="min-w-0">
          <p className="font-display text-2xl leading-tight">{r.title ?? r.domain}</p>
          <p className="mt-1 break-all text-sm text-muted-foreground">{r.url}</p>
          <p className="mt-4 text-lg">{s.desc}</p>
          <p className="mt-3 text-xs text-muted-foreground">Analyzed {fmtDate(r.analyzedAt)} · Automated check of visible signals, not a verified fact-check.</p>
        </div>
      </div>

      {!!r.relatedArticles?.length && (
        <section className="rounded-xl border-2 border-low/50 bg-secondary p-6">
          <h2 className="text-2xl font-semibold">Find related coverage from trusted publishers</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            This article received a low score. Search the same topic on established news sites; each link opens live results, so review individual articles before citing them.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {r.relatedArticles.map((suggestion) => (
              <a
                key={suggestion.publisher}
                href={suggestion.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Search ${suggestion.publisher} for articles about ${suggestion.topic}`}
                className="flex min-h-24 flex-col justify-between rounded-lg border border-border bg-card p-4 font-medium hover:border-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span>{suggestion.publisher}</span>
                <span className="mt-3 text-sm text-primary">Search related articles ↗</span>
              </a>
            ))}
          </div>
        </section>
      )}

      <Section title="Source information">
        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {[["Website name", r.siteName], ["Domain", r.domain], ["Article title", r.title], ["Author", r.author], ["Publication date", r.published ? fmtDate(r.published) : null], ["URL", r.url]].map(([k, v]) => (
            <div key={k} className="min-w-0"><dt className="text-sm text-muted-foreground">{k}</dt><dd className="break-words font-medium">{v ?? <span className="font-normal text-muted-foreground">Not found</span>}</dd></div>
          ))}
        </dl>
      </Section>

      <Section title="Why did Credisite give this rating?">
        <ul className="grid gap-2 sm:grid-cols-2">
          {r.findings.map((f) => (
            <li key={f.text} className="flex items-start gap-2"><span className={f.ok ? "text-high" : "text-medium"}>{f.ok ? "✓" : "⚠"}</span><span>{f.text}</span></li>
          ))}
        </ul>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {r.categories.map((c) => {
            const pct = c.score / c.max;
            const bar = pct >= 0.7 ? "bg-high" : pct >= 0.45 ? "bg-medium" : "bg-low";
            return (
              <div key={c.name} className="rounded-xl border border-border p-4">
                <div className="flex items-baseline justify-between gap-2"><h3 className="font-sans font-semibold">{c.name}</h3><span className="text-sm font-medium">{c.score}/{c.max}</span></div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full ${bar}`} style={{ width: `${pct * 100}%` }} /></div>
                <ul className="mt-3 space-y-1 text-sm text-muted-foreground">{c.notes.map((n) => <li key={n}>• {n}</li>)}</ul>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Disinformation check">
        <p className="-mt-2 mb-4 text-sm text-muted-foreground">These are warning signs, not proof. Credisite never labels something fake without strong evidence.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {r.disinfo.map((d) => (
            <div key={d.name} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-sans font-semibold">{d.name}</h3>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyle[d.status]}`}>{d.status}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{d.risk} risk</p>
              <p className="mt-2">{d.message}</p>
              <p className="mt-2 text-sm text-muted-foreground"><span className="font-medium text-foreground">Why: </span>{d.why}</p>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid gap-6 md:grid-cols-2">
        <Section title="Evidence">
          <ul className="space-y-1.5">
            <li>• Links to <b>{r.evidence.externalCount}</b> other websites</li>
            <li>• References section: <b>{r.evidence.hasReferences ? "Yes" : "Not found"}</b></li>
            <li>• Academic / official links: <b>{r.evidence.officialLinks.length}</b></li>
          </ul>
          {r.evidence.officialLinks.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">{r.evidence.officialLinks.map((h) => <span key={h} className="rounded-md bg-muted px-2 py-1 text-xs">{h}</span>)}</div>
          )}
        </Section>
        <Section title="Bias indicators">
          <ul className="space-y-2">{r.bias.map((b) => <li key={b}>• {b}</li>)}</ul>
        </Section>
      </div>

      <section className="rounded-2xl border-2 border-primary/30 bg-secondary p-6">
        <h2 className="text-2xl font-semibold">Recommendation for research</h2>
        <p className="mt-2 text-lg">{r.recommendation}</p>
        <Link to="/guide" className="mt-4 inline-block font-medium text-primary underline underline-offset-4">Learn how to fact-check it yourself →</Link>
      </section>
    </div>
  );
}
