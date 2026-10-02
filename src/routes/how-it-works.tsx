import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/SiteHeader";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How Credisite Works — Credibility scoring explained" },
      { name: "description", content: "The five signals Credisite uses to score a website's credibility out of 100." },
      { property: "og:title", content: "How Credisite Works" },
      { property: "og:description", content: "The five signals behind every Credisite credibility score." },
    ],
  }),
  component: How,
});

const items = [
  ["Source reliability", 30, "Is the domain educational, government, or a well-known publisher? Is the connection secure?"],
  ["Author & source identification", 20, "Is a named author listed? Does the publisher have About, Contact, or editorial pages?"],
  ["Publication date", 15, "Is the article dated, and is the information recent enough for your topic?"],
  ["Evidence & references", 20, "Does it link to outside sources, especially academic or official ones?"],
  ["Tone & objectivity", 15, "Is the language neutral, or full of clickbait, sensational words, and ads?"],
] as const;

function How() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-16">
        <h1 className="text-5xl font-semibold">How it works</h1>
        <p className="mt-4 text-lg text-muted-foreground">Credisite reads the page you paste and checks five signals. Together they add up to a score out of 100: 70+ is High, 45–69 is Medium, below 45 is Low.</p>
        <ol className="mt-10 space-y-4">
          {items.map(([name, pts, desc], i) => (
            <li key={name} className="flex gap-5 rounded-xl border border-border bg-card p-5">
              <span className="font-display text-3xl text-accent">{i + 1}</span>
              <div>
                <h2 className="text-xl font-semibold">{name} <span className="ml-2 font-sans text-sm font-normal text-muted-foreground">up to {pts} pts</span></h2>
                <p className="mt-1 text-muted-foreground">{desc}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 rounded-xl bg-muted p-5 text-sm text-muted-foreground">A score is a starting point, not a final verdict. Always compare with other sources and ask your teacher when unsure.</p>
        <Link to="/check" className="mt-8 inline-block rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground">Check a Source</Link>
      </main>
      <SiteFooter />
    </div>
  );
}
