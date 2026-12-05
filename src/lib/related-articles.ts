import type { Level } from "@/lib/credibility.functions";

export type RelatedArticleSearch = {
  publisher: string;
  topic: string;
  url: string;
};

const PUBLISHERS = [
  { name: "Reuters", domain: "reuters.com" },
  { name: "Associated Press", domain: "apnews.com" },
  { name: "BBC News", domain: "bbc.com" },
  { name: "Rappler", domain: "rappler.com" },
];

function getTopic(title: string | null, articleUrl: string) {
  const cleanTitle = title?.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim();
  if (cleanTitle) return cleanTitle.slice(0, 140);

  try {
    const segments = new URL(articleUrl).pathname.split("/").filter(Boolean);
    const lastSegment = segments[segments.length - 1] ?? "";
    return decodeURIComponent(lastSegment.replace(/\.[a-z\d]{1,6}$/i, ""))
      .replace(/[-_+]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140);
  } catch {
    return "";
  }
}

export function getRelatedArticleSearches(level: Level, title: string | null, articleUrl: string): RelatedArticleSearch[] {
  if (level !== "LOW") return [];

  const topic = getTopic(title, articleUrl);
  if (!topic) return [];

  return PUBLISHERS.map((publisher) => ({
    publisher: publisher.name,
    topic,
    url: `https://news.google.com/search?q=${encodeURIComponent(`${topic} site:${publisher.domain}`)}&hl=en-US&gl=US&ceid=US:en`,
  }));
}