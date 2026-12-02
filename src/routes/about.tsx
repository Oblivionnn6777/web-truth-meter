import { createFileRoute, Link } from "@tanstack/react-router";
import { Page } from "@/components/SiteHeader";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About Credisite" }, { name: "description", content: "What Credisite is, why it was created, and who it's for." }, { property: "og:title", content: "About Credisite" }, { property: "og:description", content: "A credible-research tool for SHS and college students of STI College Dasmariñas." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: About,
});

function About() {
  return (
    <Page>
      <div className="max-w-3xl space-y-10">
        <h1 className="text-4xl font-semibold sm:text-5xl">About Credisite</h1>
        <section><h2 className="text-2xl font-semibold">What is Credisite?</h2><p className="mt-2 text-lg text-muted-foreground">Credisite is a web-based platform created to help students, teachers, and researchers identify credible and trustworthy online information.</p></section>
        <section><h2 className="text-2xl font-semibold">Why was it created?</h2><p className="mt-2 text-lg text-muted-foreground">The internet contains huge amounts of information, but not all of it is reliable. Credisite aims to make source evaluation simpler and more accessible for students.</p></section>
        <section>
          <h2 className="text-2xl font-semibold">Target users</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">{["Senior High School students", "College students", "Teachers", "Professors", "Researchers"].map((u) => <li key={u} className="rounded-lg border border-border bg-card px-4 py-3">{u}</li>)}</ul>
          <p className="mt-4 text-muted-foreground">The project is particularly intended for the education sector of STI College Dasmariñas.</p>
        </section>
        <section className="rounded-xl bg-secondary p-6">
          <h2 className="text-2xl font-semibold">How the analysis works</h2>
          <p className="mt-2 text-muted-foreground">Credisite opens the page you paste and checks eight signals — source reliability, author, evidence, citations, domain, consistency, bias, and misinformation signs — then adds them up to a score out of 100. It is an automated prototype that reads visible signals; it doesn't replace a human fact-checker. History is saved on your own device.</p>
          <Link to="/guide" className="mt-3 inline-block text-primary underline">Read the Fact-Checking Guide</Link>
        </section>
      </div>
    </Page>
  );
}
