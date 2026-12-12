import type { Metadata } from "next";
import Link from "next/link";
import { STARTER_KIT_AMOUNT, STARTER_KIT_CURRENCY } from "@/lib/products";
import example from "@/public/samples/connector-upgrade-retest.json";

export const metadata: Metadata = {
  title: "Connector Upgrade Replay — EveryMCP",
  description: "Decide whether to ship a connector upgrade using two fictional ticket cases. Inspect the pages and download the retest list.",
  alternates: { canonical: "/starter-kit/connector-upgrade-replay" },
};

const kitPrice = new Intl.NumberFormat("en-US", {
  style: "currency", currency: STARTER_KIT_CURRENCY, maximumFractionDigits: 0,
}).format(STARTER_KIT_AMOUNT / 100);

export default function ConnectorUpgradeReplayPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6">
      <header>
        <Link href="/blog/mcp-servers-for-database-access#ticket-check" className="text-sm text-primary underline">Back to the two-row ticket check</Link>
        <h1 className="mt-5 text-4xl font-bold tracking-tight">Connector Upgrade Replay</h1>
        <p className="mt-3 text-lg">Would you ship Adapter 5? Its open-ticket row count matches Adapter 4. Check what came back on page two.</p>
      </header>

      <section aria-labelledby="worked-cases" className="space-y-4">
        <h2 id="worked-cases" className="text-2xl font-semibold">Two cases from a fictional ticket queue</h2>
        <p>Both adapters ran against the same frozen queue. Compare each version with the expected tickets. A defect that both versions share still needs a fix.</p>
        <p className="text-sm text-muted-foreground">“More” means the response included a cursor for another page. “End” marks the last page.</p>
        {example.cases.map((item) => (
          <section key={item.name} className="rounded-lg border border-border p-4">
            <h3 className="text-lg font-semibold">{item.name}</h3>
            <p className="my-2 text-sm">{item.acceptance}</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">{item.name} by page and adapter</caption>
                <thead><tr>{["Page", "Frozen expected", "Adapter 4", "Adapter 5"].map((heading) => (
                  <th key={heading} scope="col" className="border-b px-2 py-2">{heading}</th>
                ))}</tr></thead>
                <tbody>{item.pages.map((row) => (
                  <tr key={row.page} className="border-b last:border-0">
                    <th scope="row" className="px-2 py-2">{row.page}</th>
                    <td className="px-2 py-2">{row.expected}</td>
                    <td className="px-2 py-2">{row.adapter4}</td>
                    <td className="px-2 py-2">{row.adapter5}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </section>
        ))}
        <details className="rounded-lg border border-border p-4">
          <summary className="cursor-pointer font-semibold">Check your release decision and retest list</summary>
          <h3 className="mt-4 text-xl font-semibold">{example.decision}</h3>
          <p className="mt-1 text-sm">Both cases passed on Adapter 4 and failed on Adapter 5. There are two new failing cases, zero recovered cases and zero previously failing cases with a changed result.</p>
          <ul className="mt-4 space-y-4">{example.cases.map((item) => (
            <li key={item.name}>
              <h4 className="font-semibold">{item.name}</h4>
              <p className="text-sm">{item.finding}</p>
              <p className="mt-1 text-sm"><strong>Retest.</strong> {item.retest}</p>
            </li>
          ))}</ul>
          <a href="/samples/connector-upgrade-retest.json" download="connector-upgrade-retest.json" className="mt-4 inline-block font-medium text-primary underline">Download both cases and their retest steps (JSON)</a>
        </details>
      </section>

      <section aria-labelledby="your-upgrade" className="space-y-3 border-t border-border pt-6">
        <h2 id="your-upgrade" className="text-2xl font-semibold">Check your own upgrade</h2>
        <p>For one saved export, compare your sanitized CSV against a known answer, save the reference and download the differences for free.</p>
        <Link href="/tools/connector-regression" className="inline-block font-medium text-primary underline">Run the free CSV comparison</Link>
        <h3 className="pt-3 text-lg font-semibold">Replay edition of the MCP Integration Starter Kit</h3>
        <p>Proposed at {kitPrice} one time for tooling teams that repeat this decision across releases. The edition is designed to replay multiple paginated cases against two adapter versions, distinguish new failures from inherited ones, and export a retest list.</p>
        <p className="text-sm"><strong>This edition is unavailable for purchase or download.</strong> You can use the worked cases above or inspect the existing kit’s free sample.</p>
        <Link href="/pricing#starter-kit" className="inline-block font-medium text-primary underline">See the existing kit and its free sample</Link>
      </section>
    </article>
  );
}
