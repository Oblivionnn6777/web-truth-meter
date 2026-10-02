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
      className="flex flex-col gap-2 rounded-xl border border-border bg-card p-2 shadow-sm sm:flex-row"
    >
      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://example.com/article"
        aria-label="Website URL or article link"
        className="flex-1 rounded-lg bg-transparent px-4 py-3 outline-none placeholder:text-muted-foreground"
      />
      <button type="submit" className="rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground hover:bg-accent/90">
        {label}
      </button>
    </form>
  );
}
