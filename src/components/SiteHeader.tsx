import { Link } from "@tanstack/react-router";
import { useState } from "react";
import logo from "@/assets/credisite-logo.png";

const links = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/history", label: "Search History" },
  { to: "/compare", label: "Compare Sources" },
  { to: "/guide", label: "Fact-Checking Guide" },
  { to: "/about", label: "About Credisite" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <img src={logo} alt="" width={32} height={32} className="size-8" />
          <span className="font-display text-xl font-semibold">Credisite</span>
        </Link>
        <nav className="hidden items-center gap-1 text-sm lg:flex">
          {links.map((l) => (
            <Link key={l.to} to={l.to} activeOptions={{ exact: true }} className="rounded-md px-2.5 py-2 text-muted-foreground hover:text-foreground" activeProps={{ className: "!text-foreground font-medium" }}>{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/check" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">Check a Source</Link>
          <button onClick={() => setOpen(!open)} aria-label="Menu" className="rounded-md border border-border px-3 py-2 text-sm lg:hidden">{open ? "Close" : "Menu"}</button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border px-5 py-3 lg:hidden">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block rounded-md px-2 py-2.5 text-muted-foreground" activeOptions={{ exact: true }} activeProps={{ className: "!text-foreground font-medium" }}>{l.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
      Credisite · Search with Sight, Find What's Right! · A research prototype for the STI College Dasmariñas community
    </footer>
  );
}

export function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">{children}</main>
      <SiteFooter />
    </div>
  );
}
