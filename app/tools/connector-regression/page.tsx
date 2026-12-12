import type { Metadata } from "next";
import Link from "next/link";
import { ConnectorRegression } from "@/components/ConnectorRegression";

export const metadata: Metadata = {
  title: "Connector export regression test — EveryMCP",
  description: "Compare a second CSV export with a saved reference in your browser. Find missing rows, unexpected IDs and changed fields.",
  alternates: { canonical: "/tools/connector-regression" },
};

export default function ConnectorRegressionPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link className="text-sm text-primary underline" href="/blog/mcp-servers-for-database-access#ticket-check">Database selection guide</Link>
      <h1 className="mt-4 text-4xl font-bold tracking-tight">Connector export regression test</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Check a second CSV against a known answer before accepting a connector change. Start with the synthetic tickets or paste sanitized exports. Your entries stay in this browser tab unless you download them.</p>
      <ConnectorRegression />
      <p className="mt-8 text-sm">Need to check multiple pages across versions? <Link className="text-primary underline" href="/starter-kit/connector-upgrade-replay">Work through a two-case adapter upgrade</Link>.</p>
      <p className="mt-3 text-sm"><Link className="text-primary underline" href="/plan?goal=analyze-data">See the data-analysis setup plan and $49 kit availability</Link></p>
    </section>
  );
}
