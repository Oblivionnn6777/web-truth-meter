import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type Category = { name: string; score: number; max: number; notes: string[] };
export type Report = {
  url: string;
  domain: string;
  title: string | null;
  score: number;
  level: "HIGH" | "MEDIUM" | "LOW";
  categories: Category[];
  fetched: boolean;
};

const SENSATIONAL = [
  "shocking", "you won't believe", "miracle", "secret they", "exposed", "must see",
  "unbelievable", "destroyed", "doctors hate", "100% proven", "breaking!!!",
];
const TRUSTED = [
  "wikipedia.org", "britannica.com", "nature.com", "sciencedirect.com", "ncbi.nlm.nih.gov",
  "who.int", "reuters.com", "apnews.com", "bbc.com", "bbc.co.uk", "nytimes.com", "jstor.org",
  "springer.com", "ieee.org", "un.org", "worldbank.org", "pna.gov.ph", "rappler.com", "inquirer.net",
];
const SATIRE_OR_LOW = ["theonion.com", "babylonbee.com", "blogspot.com", "wordpress.com", "medium.com"];

function meta(html: string, key: string) {
  const re = new RegExp(`<meta[^>]+(?:name|property)=["']${key}["'][^>]*content=["']([^"']+)`, "i");
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:name|property)=["']${key}["']`, "i");
  return html.match(re)?.[1] ?? html.match(re2)?.[1] ?? null;
}

export const analyzeSource = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ url: z.string().trim().min(3).max(2000) }).parse(d))
  .handler(async ({ data }): Promise<Report> => {
    let raw = data.url;
    if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
    let u: URL;
    try {
      u = new URL(raw);
    } catch {
      throw new Error("That doesn't look like a valid link.");
    }
    const domain = u.hostname.replace(/^www\./, "");

    let html = "";
    let fetched = false;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 9000);
      const res = await fetch(u.toString(), {
        signal: ctrl.signal,
        headers: { "User-Agent": "Mozilla/5.0 (Credisite source checker)" },
        redirect: "follow",
      });
      clearTimeout(t);
      if (res.ok) {
        html = (await res.text()).slice(0, 600_000);
        fetched = true;
      }
    } catch {
      /* page unreachable; score on URL signals only */
    }
    const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").toLowerCase();

    // 1. Source reliability
    const rel: Category = { name: "Source reliability", score: 0, max: 30, notes: [] };
    if (/\.(edu|gov)(\.[a-z]{2})?$/.test(domain)) { rel.score += 22; rel.notes.push("Educational or government domain."); }
    else if (TRUSTED.some((d) => domain === d || domain.endsWith("." + d))) { rel.score += 24; rel.notes.push("Widely recognized, established publisher."); }
    else if (domain.endsWith(".org")) { rel.score += 14; rel.notes.push("Organization domain (.org) — check who runs it."); }
    else { rel.score += 10; rel.notes.push("Commercial or general domain — reputation not confirmed."); }
    if (SATIRE_OR_LOW.some((d) => domain.endsWith(d))) { rel.score = Math.max(0, rel.score - 8); rel.notes.push("Open blogging or satire platform — anyone can publish."); }
    if (u.protocol === "https:") { rel.score += 6; rel.notes.push("Secure connection (HTTPS)."); } else rel.notes.push("No secure connection (HTTP).");
    rel.score = Math.min(rel.max, rel.score);

    // 2. Author / source identification
    const auth: Category = { name: "Author & source identification", score: 0, max: 20, notes: [] };
    const author = meta(html, "author") || meta(html, "article:author") || (html.match(/"author"\s*:\s*\{[^}]*"name"\s*:\s*"([^"]+)/)?.[1] ?? null);
    if (author) { auth.score += 12; auth.notes.push(`Author identified: ${author.slice(0, 60)}.`); } else auth.notes.push("No author name found.");
    if (/about us|about-us|\/about|contact us|editorial (policy|standards)/i.test(html)) { auth.score += 8; auth.notes.push("Publisher has About/Contact or editorial info."); } else auth.notes.push("No About or Contact page detected.");

    // 3. Date & currency
    const date: Category = { name: "Publication date", score: 0, max: 15, notes: [] };
    const pub = meta(html, "article:published_time") || meta(html, "date") || meta(html, "pubdate") || (html.match(/"datePublished"\s*:\s*"([^"]+)/)?.[1] ?? null);
    if (pub && !isNaN(Date.parse(pub))) {
      const years = (Date.now() - Date.parse(pub)) / 3.15e10;
      date.score = years < 3 ? 15 : years < 8 ? 10 : 6;
      date.notes.push(`Published ${new Date(pub).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}.`);
      if (years >= 8) date.notes.push("Older source — check for newer information.");
    } else date.notes.push("No publication date found.");

    // 4. Evidence & references
    const ev: Category = { name: "Evidence & references", score: 0, max: 20, notes: [] };
    const links = [...html.matchAll(/href=["'](https?:\/\/[^"']+)/gi)].map((m) => { try { return new URL(m[1] ?? "").hostname.replace(/^www\./, ""); } catch { return ""; } });
    const external = new Set(links.filter((h) => h && h !== domain && !h.endsWith("." + domain)));
    const citations = [...external].filter((h) => /\.(edu|gov)|doi\.org|ncbi|who\.int|jstor|nature\.com|springer/.test(h)).length;
    ev.score += Math.min(10, external.size);
    ev.score += Math.min(10, citations * 4);
    ev.notes.push(`${external.size} external sites linked.`);
    ev.notes.push(citations ? `${citations} links to academic or official sources.` : "No links to academic or official sources.");
    if (/references|bibliography|sources:|works cited/.test(text)) { ev.score = Math.min(20, ev.score + 4); ev.notes.push("Has a references or sources section."); }

    // 5. Tone & objectivity
    const tone: Category = { name: "Tone & objectivity", score: 15, max: 15, notes: [] };
    const hits = SENSATIONAL.filter((w) => text.includes(w));
    const excl = (text.match(/!!+/g) || []).length;
    if (hits.length) { tone.score -= Math.min(10, hits.length * 4); tone.notes.push(`Sensational wording found: "${hits.slice(0, 3).join('", "')}".`); }
    if (excl > 3) { tone.score -= 3; tone.notes.push("Heavy use of exclamation marks."); }
    const ads = (html.match(/adsbygoogle|doubleclick|taboola|outbrain/gi) || []).length;
    if (ads > 5) { tone.score -= 2; tone.notes.push("Lots of advertising or clickbait widgets."); }
    if (!tone.notes.length) tone.notes.push(fetched ? "Neutral, non-sensational language." : "Could not read the page text.");
    tone.score = Math.max(0, tone.score);

    if (!fetched) {
      auth.notes.unshift("Page could not be opened — score is based on the web address only.");
    }
    const categories = [rel, auth, date, ev, tone];
    const score = Math.round(categories.reduce((s, c) => s + c.score, 0));
    const level = score >= 70 ? "HIGH" : score >= 45 ? "MEDIUM" : "LOW";
    const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim().slice(0, 160) || null;
    return { url: u.toString(), domain, title, score, level, categories, fetched };
  });
