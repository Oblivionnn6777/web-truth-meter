import { describe, expect, it } from "vitest";
import { getRelatedArticleSearches } from "@/lib/related-articles";

describe("related article searches", () => {
  it("offers topic-matched searches from established publishers for low-credibility articles", () => {
    const suggestions = getRelatedArticleSearches(
      "LOW",
      "How climate change affects public health",
      "https://example.com/climate-health",
    );

    expect(suggestions).toHaveLength(4);
    const firstSuggestion = suggestions[0];
    expect(firstSuggestion).toBeDefined();
    if (!firstSuggestion) return;

    const searchUrl = new URL(firstSuggestion.url);
    expect(searchUrl.origin).toBe("https://news.google.com");
    expect(searchUrl.searchParams.get("q")).toContain("How climate change affects public health");
    expect(searchUrl.searchParams.get("q")).toContain("site:reuters.com");
  });

  it("does not offer low-credibility alternatives for higher-rated sources", () => {
    expect(getRelatedArticleSearches("MEDIUM", "Climate change and public health", "https://example.com/article")).toEqual([]);
    expect(getRelatedArticleSearches("HIGH", "Climate change and public health", "https://example.com/article")).toEqual([]);
  });
});