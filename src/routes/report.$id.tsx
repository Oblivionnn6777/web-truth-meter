import { createFileRoute, Link } from "@tanstack/react-router";
import { Page } from "@/components/SiteHeader";
import { ReportView } from "@/components/ReportView";
import { useHistory } from "@/lib/history";

export const Route = createFileRoute("/report/$id")({
  head: () => ({ meta: [{ title: "Source Report — Credisite" }, { name: "description", content: "A saved Credisite credibility report." }, { property: "og:title", content: "Source Report — Credisite" }, { property: "og:description", content: "A saved Credisite credibility report." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: ReportPage,
});

function ReportPage() {
  const { id } = Route.useParams();
  const { list, ready } = useHistory();
  const r = list.find((x) => x.id === id);
  return (
    <Page>
      <Link to="/history" className="text-sm text-muted-foreground hover:text-foreground">← Back to Search History</Link>
      <div className="mt-4">
        {!ready ? null : r ? <ReportView r={r} /> : <p className="text-muted-foreground">This report isn't saved on this device.</p>}
      </div>
    </Page>
  );
}
