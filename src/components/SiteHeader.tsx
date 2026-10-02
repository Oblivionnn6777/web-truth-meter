import { Link } from "@tanstack/react-router";
import logo from "@/assets/credisite-logo.png";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background/90 backdrop-blur sticky top-0 z-30">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="" width={32} height={32} className="size-8" />
          <span className="font-display text-xl font-semibold">Credisite</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link to="/how-it-works" className="hidden sm:block rounded-md px-3 py-2 text-muted-foreground hover:text-foreground" activeProps={{ className: "text-foreground font-medium" }}>How it works</Link>
          <Link to="/check" className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90">Check a Source</Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
      Credisite · Search with Sight, Find What's Right! · Built for the STI College Dasmariñas community
    </footer>
  );
}
