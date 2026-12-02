import { createFileRoute, Link } from "@tanstack/react-router";
import { Page } from "@/components/SiteHeader";

export const Route = createFileRoute("/guide")({
  head: () => ({ meta: [{ title: "How to Fact-Check Information — Credisite" }, { name: "description", content: "Six simple checks students can use to evaluate any online source." }, { property: "og:title", content: "How to Fact-Check Information — Credisite" }, { property: "og:description", content: "Quick, student-friendly tips for checking online sources." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Guide,
});

const tips = [
  ["Check the Author", ["Who wrote the information?", "Do they have relevant expertise?"], "Search the author's name. A teacher, researcher, or journalist with experience in the topic is a good sign."],
  ["Check the Evidence", ["Does the article provide evidence or references?"], "Good sources link to studies, data, or official reports so you can check them yourself."],
  ["Check the Date", ["Is the information current?"], "Science, technology, and news change fast. Older isn't always wrong, but look for newer updates."],
  ["Check Other Sources", ["Do other reliable sources report the same information?"], "If only one website says it, be careful. Look for the same facts on 2–3 trusted sites."],
  ["Check the Website", ["Who owns the website?", "Is the organization identifiable?"], "Look for an About page. .edu and .gov sites belong to real institutions."],
  ["Watch for Bias", ["Does the article use highly emotional or one-sided language?"], "Words like \"shocking\", \"always\", or \"everyone knows\" can be a sign the writer wants to persuade, not inform."],
] as const;

function Guide() {
  return (
    <Page>
      <h1 className="text-4xl font-semibold sm:text-5xl">How to Fact-Check Information</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Credisite helps, but the best researchers check sources themselves. Here are six quick questions to ask.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {tips.map(([t, qs, tip], i) => (
          <section key={t} className="rounded-xl border border-border bg-card p-6">
            <span className="font-display text-3xl text-accent">{i + 1}</span>
            <h2 className="mt-1 text-2xl font-semibold">{t}</h2>
            <ul className="mt-3 space-y-1 font-medium">{qs.map((q) => <li key={q}>{q}</li>)}</ul>
            <p className="mt-3 text-muted-foreground">{tip}</p>
          </section>
        ))}
      </div>
      <div className="mt-10 rounded-xl bg-secondary p-6">
        <p className="text-lg">Ready to practice? Paste a source and see how it scores on each of these checks.</p>
        <Link to="/check" className="motion-button mt-4 inline-block rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground">Check a Source</Link>
      </div>
    </Page>
  );
}
