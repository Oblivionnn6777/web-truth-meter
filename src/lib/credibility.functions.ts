import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRelatedArticleSearches, type RelatedArticleSearch } from "@/lib/related-articles";

export type Level = "HIGH" | "MEDIUM" | "LOW";
export type Category = { name: string; score: number; max: number; notes: string[] };
export type Finding = { ok: boolean; text: string };
export type DisinfoStatus = "Verified / Supported" | "Needs Verification" | "Potentially Misleading";
export type DisinfoCheck = { name: string; status: DisinfoStatus; risk: "Low" | "Medium" | "High"; message: string; why: string };
export type Report = {
  id: string;
  analyzedAt: string;
  url: string;
  domain: string;
  siteName: string | null;
  title: string | null;
  author: string | null;
  published: string | null;
  score: number;
  level: Level;
  categories: Category[];
  findings: Finding[];
  disinfo: DisinfoCheck[];
  evidence: { externalCount: number; officialLinks: string[]; hasReferences: boolean };
  bias: string[];
  summary: { evidence: "Strong" | "Moderate" | "Weak"; bias: "Low" | "Medium" | "High"; references: "Yes" | "Some" | "No" };
  recommendation: string;
  fetched: boolean;
  relatedArticles?: RelatedArticleSearch[];
};

const SENSATIONAL = ["shocking", "you won't believe", "miracle", "secret they", "exposed", "must see", "unbelievable", "doctors hate", "100% proven", "mind-blowing", "jaw-dropping", "wake up"];
const LOADED = ["everyone knows", "obviously", "always", "never", "radical", "corrupt", "evil", "disgrace", "propaganda", "idiots", "traitor", "sheeple", "mainstream media lies"];
const CLAIMS = ["studies show", "experts say", "scientists say", "research proves", "it is proven", "according to sources", "many believe", "some say", "reports suggest"];
const TRUSTED = ["wikipedia.org", "britannica.com", "nature.com", "sciencedirect.com", "ncbi.nlm.nih.gov", "nih.gov", "who.int", "reuters.com", "apnews.com", "bbc.com", "bbc.co.uk", "nytimes.com", "jstor.org", "springer.com", "ieee.org", "un.org", "worldbank.org", "pna.gov.ph", "rappler.com", "inquirer.net", "philstar.com", "gmanetwork.com", "abs-cbn.com", "nationalgeographic.com", "smithsonianmag.com", "theguardian.com"];
const OPEN_PLATFORMS = ["blogspot.com", "wordpress.com", "medium.com", "substack.com", "tumblr.com", "wixsite.com", "weebly.com"];
const SATIRE = ["theonion.com", "babylonbee.com", "clickhole.com"];
const OFFICIAL_RE = /\.(edu|gov)(\.[a-z]{2})?$|doi\.org|ncbi|who\.int|jstor|nature\.com|springer|sciencedirect|un\.org|worldbank/;

function meta(html: string, key: string) {
  const re = new RegExp(`<meta[^>]+(?:name|property)=["']${key}["'][^>]*content=["']([^"']+)`, "i");
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:name|property)=["']${key}["']`, "i");
  return html.match(re)?.[1] ?? html.match(re2)?.[1] ?? null;
}
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
const ends = (domain: string, list: string[]) => list.some((d) => domain === d || domain.endsWith("." + d));

export const analyzeSource = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ url: z.string().trim().min(3).max(2000) }).parse(d))
  .handler(async ({ data }): Promise<Report> => {
    let raw = data.url;
    if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
    let u: URL;
    try {
      u = new URL(raw);
      if (!u.hostname.includes(".")) throw new Error();
    } catch {
      throw new Error("That doesn't look like a valid link. Try something like https://example.com/article");
    }
    const domain = u.hostname.replace(/^www\./, "");

    let html = "";
    let fetched = false;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 9000);
      const res = await fetch(u.toString(), { signal: ctrl.signal, headers: { "User-Agent": "Mozilla/5.0 (Credisite source checker)" }, redirect: "follow" });
      clearTimeout(t);
      if (res.ok) { html = (await res.text()).slice(0, 800_000); fetched = true; }
    } catch { /* unreachable; URL-only scoring */ }

    const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<nav[\s\S]*?<\/nav>|<footer[\s\S]*?<\/footer>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    const text = body.toLowerCase();
    const words = text.split(" ").filter(Boolean).length;
    const title = decode(meta(html, "og:title") ?? html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "") || null;
    const siteName = decode(meta(html, "og:site_name") ?? "") || null;
    const authorRaw = meta(html, "author") || meta(html, "article:author") || html.match(/"author"\s*:\s*(?:\[\s*)?\{[^}]*"name"\s*:\s*"([^"]+)/)?.[1] || null;
    const author = authorRaw && !/^https?:/.test(authorRaw) ? decode(authorRaw).slice(0, 80) : null;
    const pubRaw = meta(html, "article:published_time") || meta(html, "date") || meta(html, "pubdate") || html.match(/"datePublished"\s*:\s*"([^"]+)/)?.[1] || null;
    const published = pubRaw && !isNaN(Date.parse(pubRaw)) ? new Date(pubRaw).toISOString() : null;
    const modified = meta(html, "article:modified_time") || html.match(/"dateModified"\s*:\s*"([^"]+)/)?.[1] || null;

    const linkHosts = [...html.matchAll(/href=["'](https?:\/\/[^"']+)/gi)].map((m) => { try { return new URL(m[1] ?? "").hostname.replace(/^www\./, ""); } catch { return ""; } });
    const external = [...new Set(linkHosts.filter((h) => h && h !== domain && !h.endsWith("." + domain)))];
    const official = external.filter((h) => OFFICIAL_RE.test(h));
    const hasReferences = /\b(references|bibliography|works cited|sources:|citations)\b/.test(text);
    const sensational = SENSATIONAL.filter((w) => text.includes(w));
    const loaded = LOADED.filter((w) => new RegExp(`\\b${w}\\b`).test(text));
    const claims = CLAIMS.filter((w) => text.includes(w));
    const exclaims = (body.match(/!{2,}/g) || []).length;
    const capsTitle = title ? (title.match(/\b[A-Z]{4,}\b/g) || []).length : 0;
    const ads = (html.match(/adsbygoogle|doubleclick|taboola|outbrain|mgid/gi) || []).length;
    const firstPerson = (text.match(/\b(i think|i believe|in my opinion|i feel)\b/g) || []).length;
    const hasAbout = /href=["'][^"']*(about|contact|editorial|masthead|our-team)[^"']*["']/i.test(html);
    const isOfficialDomain = /\.(edu|gov)(\.[a-z]{2})?$/.test(domain);
    const isTrusted = ends(domain, TRUSTED);
    const isOpen = ends(domain, OPEN_PLATFORMS);
    const isSatire = ends(domain, SATIRE);

    const cats: Category[] = [];
    const add = (name: string, max: number, score: number, notes: string[]) => cats.push({ name, max, score: Math.max(0, Math.min(max, Math.round(score))), notes });

    // Source reliability (15)
    {
      const n: string[] = []; let s = 5;
      if (isTrusted) { s = 14; n.push("This is a well-known, established publisher."); }
      else if (isOfficialDomain) { s = 13; n.push("This is a school or government website."); }
      else n.push("We couldn't confirm this publisher's reputation.");
      if (isOpen) { s -= 3; n.push("This is an open blogging platform — anyone can post here."); }
      if (isSatire) { s = 1; n.push("This site is known for satire (jokes), not real news."); }
      if (u.protocol === "https:") s += 1;
      add("Source reliability", 15, s, n);
    }
    // Author identification (15)
    {
      const n: string[] = []; let s = 0;
      if (author) { s += 10; n.push(`Author named: ${author}.`); } else n.push("No author name was found.");
      if (siteName) { s += 2; n.push(`Publisher name shown: ${siteName}.`); }
      if (hasAbout) { s += 3; n.push("The site has About, Contact, or editorial pages."); }
      add("Author / source identification", 15, s, n);
    }
    // Evidence provided (15)
    {
      const n: string[] = []; let s = Math.min(9, external.length * 0.6);
      n.push(`Links to ${external.length} other websites.`);
      if (hasReferences) { s += 6; n.push("Has a references or sources section."); } else n.push("No references section found.");
      add("Evidence provided", 15, s, n);
    }
    // Citation quality (10)
    {
      const n: string[] = [];
      const s = official.length ? Math.min(10, 4 + official.length * 2) : external.length > 10 ? 3 : 0;
      n.push(official.length ? `${official.length} links to academic, school, or government sources.` : "No links to academic or official sources were found.");
      add("Citation quality", 10, s, n);
    }
    // Domain information (10)
    {
      const n: string[] = []; let s = 4;
      if (isOfficialDomain) { s = 10; n.push("Domain ending (.edu / .gov) is restricted to real institutions."); }
      else if (domain.endsWith(".org")) { s = 6; n.push(".org domain — often non-profits, but anyone can register one."); }
      else if (isTrusted) { s = 9; n.push("Long-established domain."); }
      else n.push("General domain — check who owns the website.");
      if (u.protocol === "https:") { s += 1; n.push("Uses a secure connection (HTTPS)."); } else n.push("Not using a secure connection (HTTP).");
      if (/\d{3,}|-{2,}|\.(xyz|top|click|info|buzz)$/.test(domain)) { s -= 3; n.push("The web address looks unusual — be careful."); }
      add("Domain information", 10, s, n);
    }
    // Content consistency (10)
    {
      const n: string[] = []; let s = 0;
      if (!fetched) n.push("The page couldn't be opened, so content wasn't checked.");
      else {
        const tw = (title ?? "").toLowerCase().split(/\W+/).filter((w) => w.length > 4);
        const match = tw.length ? tw.filter((w) => text.includes(w)).length / tw.length : 0;
        if (match >= 0.6) { s += 4; n.push("The headline matches what the article talks about."); } else n.push("The headline may not match the content well.");
        if (words > 400) { s += 3; n.push("The article has enough detail to evaluate."); } else n.push("Very little text on the page.");
        if (published) { s += 2; n.push("Publication date is shown."); } else n.push("No publication date was found.");
        if (modified) { s += 1; n.push("Shows when it was last updated."); }
      }
      add("Content consistency", 10, s, n);
    }
    // Potential bias (15, higher = less bias)
    {
      const n: string[] = []; let s = fetched ? 15 : 8;
      if (loaded.length) { s -= Math.min(8, loaded.length * 2); n.push(`One-sided or loaded words found: "${loaded.slice(0, 4).join('", "')}".`); }
      if (firstPerson > 3) { s -= 3; n.push("Written a lot like a personal opinion."); }
      if (exclaims > 3) { s -= 2; n.push("Uses many exclamation marks."); }
      if (!n.length) n.push(fetched ? "Language looks mostly neutral." : "Couldn't read the text to check for bias.");
      add("Potential bias", 15, s, n);
    }
    // Misinformation indicators (10, higher = fewer indicators)
    {
      const n: string[] = []; let s = fetched ? 10 : 5;
      if (sensational.length) { s -= Math.min(5, sensational.length * 2); n.push(`Clickbait-style words found: "${sensational.slice(0, 3).join('", "')}".`); }
      if (capsTitle) { s -= 2; n.push("The headline uses ALL-CAPS words."); }
      if (claims.length && !official.length) { s -= 3; n.push("Makes claims like \"studies show\" without linking to the studies."); }
      if (ads > 6) { s -= 1; n.push("Heavy advertising or clickbait widgets."); }
      if (isSatire) s = 0;
      if (!n.length) n.push(fetched ? "No common misinformation warning signs found." : "Couldn't read the text to check.");
      add("Misinformation indicators", 10, s, n);
    }

    const score = cats.reduce((a, c) => a + c.score, 0);
    const level: Level = score >= 70 ? "HIGH" : score >= 45 ? "MEDIUM" : "LOW";

    // Findings
    const findings: Finding[] = [
      { ok: !!author, text: author ? "Author identified" : "No author identified" },
      { ok: hasReferences || official.length > 0, text: hasReferences || official.length ? "Sources and references provided" : "No clear sources or references" },
      { ok: !(claims.length && !official.length), text: claims.length && !official.length ? "Some claims require additional verification" : "Claims appear supported by linked evidence" },
      { ok: hasAbout || isTrusted || isOfficialDomain, text: hasAbout || isTrusted || isOfficialDomain ? "Website has identifiable ownership" : "Website ownership is unclear" },
      { ok: !!published, text: published ? "Publication date shown" : "No publication date" },
      { ok: !loaded.length, text: loaded.length ? "Some potentially biased language detected" : "Language appears mostly neutral" },
      { ok: !sensational.length, text: sensational.length ? "Sensational or clickbait wording detected" : "No clickbait wording detected" },
    ];
    if (!fetched) findings.unshift({ ok: false, text: "Page could not be opened — results are based on the web address only" });

    // Disinformation checks
    const risk = (bad: number) => (bad >= 2 ? "High" : bad === 1 ? "Medium" : "Low") as DisinfoCheck["risk"];
    const status = (bad: number): DisinfoStatus => (bad >= 2 ? "Potentially Misleading" : bad === 1 ? "Needs Verification" : "Verified / Supported");
    const disinfo: DisinfoCheck[] = [];
    {
      const bad = (isSatire ? 2 : 0) + (!author && !published && sensational.length ? 2 : 0) + (isOpen && !author ? 1 : 0);
      const b = Math.min(2, bad);
      disinfo.push({ name: "Fake news signs", status: status(b), risk: risk(b),
        message: isSatire ? "This website publishes satire. Its stories are jokes, not real news." : b ? "Some common fake-news warning signs were found." : "No common fake-news warning signs were found.",
        why: "We look for satire sites, missing author and date combined with sensational wording, and anonymous posts on open platforms." });
    }
    {
      const b = Math.min(2, (capsTitle ? 1 : 0) + (sensational.length ? 1 : 0));
      disinfo.push({ name: "Misleading information", status: status(b), risk: risk(b),
        message: b ? "The headline or wording may be designed to grab attention more than inform." : "The headline and wording don't look designed to mislead.",
        why: "Clickbait headlines and ALL-CAPS words often exaggerate what an article actually says." });
    }
    {
      const b = claims.length && !official.length ? (claims.length > 2 ? 2 : 1) : 0;
      disinfo.push({ name: "Unsupported claims", status: status(b), risk: risk(b),
        message: b ? "Some claims in this article are presented without supporting evidence." : claims.length ? "Claims are backed by links to official or academic sources." : "No vague, unsupported claim phrases were found.",
        why: b ? `Phrases like "${claims.slice(0, 2).join('", "')}" appear, but the article doesn't link to the studies or experts.` : "We look for phrases like \"studies show\" and check whether real sources are linked." });
    }
    disinfo.push({ name: "Contradictory information", status: "Needs Verification", risk: "Low",
      message: "Credisite can't automatically confirm whether other sources agree with this one.",
      why: "Comparing facts across sources needs a fact-checking service. Use Compare Sources or check 2–3 other reliable sites yourself." });
    {
      const b = Math.min(2, sensational.length + (exclaims > 3 ? 1 : 0));
      disinfo.push({ name: "Manipulative language", status: status(b), risk: risk(b),
        message: b ? "Some wording is meant to provoke strong emotions." : "No strongly emotional or manipulative wording found.",
        why: "Emotional language can push readers to believe or share something without checking it." });
    }
    {
      const b = Math.min(2, (loaded.length >= 3 ? 2 : loaded.length ? 1 : 0) + (firstPerson > 3 ? 1 : 0));
      disinfo.push({ name: "Potentially biased content", status: status(b), risk: risk(b),
        message: b ? "Parts of the text may present only one side." : "The text doesn't show strong signs of one-sided writing.",
        why: "One-sided words and lots of personal opinion can mean the article isn't presenting all viewpoints." });
    }
    if (!fetched) disinfo.forEach((d) => { if (d.name !== "Contradictory information") { d.status = "Needs Verification"; d.risk = "Medium"; d.message = "Couldn't read this page, so this wasn't checked."; } });

    const bias: string[] = [];
    if (loaded.length) bias.push(`Loaded or absolute words appear: "${loaded.join('", "')}". These can signal a one-sided view.`);
    if (firstPerson > 3) bias.push("The writer shares personal opinions often. That's fine for opinion pieces, but they aren't neutral reporting.");
    if (exclaims > 3) bias.push("Frequent exclamation marks suggest an emotional tone.");
    if (!bias.length) bias.push(fetched ? "No strong bias indicators were found. This doesn't guarantee the source is unbiased." : "Bias couldn't be checked because the page couldn't be opened.");

    const evScore = cats[2]!.score + cats[3]!.score;
    const summary: Report["summary"] = {
      evidence: evScore >= 16 ? "Strong" : evScore >= 8 ? "Moderate" : "Weak",
      bias: cats[6]!.score >= 12 ? "Low" : cats[6]!.score >= 7 ? "Medium" : "High",
      references: hasReferences && official.length ? "Yes" : hasReferences || official.length || external.length > 5 ? "Some" : "No",
    };
    const recommendation = level === "HIGH"
      ? "This source shows strong credibility signals. It's still good practice to confirm key facts with another reliable source before citing it."
      : level === "MEDIUM"
        ? "Consider verifying the claims using additional reliable sources before using this information in academic work."
        : "Be careful with this source. Look for the same information from a school, government, or established news source before relying on it.";
    const relatedArticles = getRelatedArticleSearches(level, title, u.toString());

    return {
      id: crypto.randomUUID(), analyzedAt: new Date().toISOString(), url: u.toString(), domain, siteName, title, author, published,
      score, level, categories: cats, findings, disinfo,
      evidence: { externalCount: external.length, officialLinks: official.slice(0, 12), hasReferences },
      bias, summary, recommendation, fetched, relatedArticles,
    };
  });
