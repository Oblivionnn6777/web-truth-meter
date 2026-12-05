import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";

export function UrlForm({ initial = "", label = "Check Credibility" }: { initial?: string; label?: string }) {
  const [url, setUrl] = useState(initial);
  const navigate = useNavigate();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (url.trim()) navigate({ to: "/check", search: { url: url.trim() } });
      }}
      className="flex flex-col gap-2 rounded-xl border-2 border-primary/35 bg-card p-2 shadow-sm transition-[border-color,box-shadow] focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-ring/35 sm:flex-row"
    >
      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://example.com/article"
        aria-label="Website URL or article link"
        className="min-w-0 flex-1 rounded-lg bg-transparent px-4 py-3 outline-none placeholder:text-muted-foreground"
      />
      <button type="submit" className="rounded-lg border border-accent/80 bg-accent px-6 py-3 font-semibold text-accent-foreground hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        {label}
      </button>
    </form>
  );
}
