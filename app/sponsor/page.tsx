import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { LeadForm } from "@/components/LeadForm";
import { SponsorPreview } from "@/components/SponsorPreview";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Sponsor EveryMCP",
  description: "Prepare a proposal for a disclosed directory sponsorship. One-time placements start at $500 and require scope and inventory approval.",
  alternates: { canonical: "/sponsor" }
};

export default function SponsorPage() {
  const brief = readFileSync(join(process.cwd(), "public/samples/directory-sponsor-brief.md"), "utf8");

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-12 text-foreground sm:px-6">
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        <article className="rounded-3xl border border-border bg-background p-6 shadow-soft sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Directory sponsorship</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Propose a sponsored placement</h1>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            Choose a category or comparison where your product helps a developer make a specific decision.
            For example, a retrieval tool could propose a placement alongside the{" "}
            <Link href="/blog/mcp-servers-for-web-scraping" className="text-primary underline underline-offset-4">web scraping guide</Link>.
          </p>
          <h2 className="mt-8 text-xl font-extrabold">From $500 one time</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">Each proposal requires approval of the page, inventory, dates, copy and fee before a placement can be booked.</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6">
            <li>One placement labeled <strong>Sponsored</strong>, separate from the editorial comparison, with your product name, approved description and destination link.</li>
            <li>An agreed start and end date. Delivery evidence consists of the public page URL and a dated screenshot showing the placement.</li>
          </ul>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">Sponsorship leaves organic directory order and editorial recommendations independent. The package carries no traffic or lead guarantee.</p>
          <Button asChild className="mt-5 h-auto whitespace-normal py-3">
            <a href="/samples/directory-sponsor-brief.md" download>Download the sponsor brief (Markdown)</a>
          </Button>
          <p className="mt-2 text-sm text-muted-foreground">Fill out this blank template offline for any category or comparison.</p>
          <p className="mt-6 text-sm text-muted-foreground">
            For enterprise implementation questions,{" "}
            <Link href="/services" className="text-primary underline underline-offset-4">share consulting context</Link>.
          </p>
        </article>
        <SponsorPreview template={brief} />
        <article id="sponsor-inquiry" className="rounded-3xl border border-border bg-background p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight">Sponsor inquiry</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            For a business inquiry, use the contact details on the{" "}
            <a href="https://taidurden.com/ventures/everymcp/" referrerPolicy="no-referrer" className="text-primary underline underline-offset-4">EveryMCP owner page</a>.
            Include the page, developer use case and preferred dates from your brief. Booking requires a separate agreement.
          </p>
          <LeadForm
            className="mt-6"
            intent="sponsor"
            messagePlaceholder="Which page fits your product, what decision does it support, and when would you like the placement to run?"
            submitLabel="Share sponsorship proposal"
            successMessage="Your inquiry was saved."
          />
        </article>
      </div>
    </section>
  );
}
