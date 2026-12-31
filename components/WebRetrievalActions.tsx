"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Resource = "worksheet" | "offer" | "planner";

function recordIntent(resource: Resource | "trial", candidate?: string) {
  try {
    void Promise.resolve(track("web_retrieval_resource_clicked", { article: "web-scraping", resource, ...(candidate && { candidate }) })).catch(() => {});
  } catch {
    // Optional telemetry must never interrupt navigation or the free download.
  }
}

export function WebRetrievalActions({ kind }: { kind: Resource }) {
  if (kind === "worksheet") {
    return <Button asChild className="mt-5 h-auto whitespace-normal py-3"><a href="/samples/web-retrieval-evaluation.md" download onClick={() => recordIntent(kind)}>Download the free evaluation worksheet</a></Button>;
  }

  const offer = kind === "offer";
  return (
    <Button asChild variant={offer ? "default" : "outline"} className={cn("h-auto whitespace-normal py-3", !offer && "text-foreground")}>
      <Link href={offer ? "/pricing#kit-preview" : "/plan?goal=research"} onClick={() => recordIntent(kind)}>
        {offer ? "Review the starter kit sample and price" : "See a free research stack with Fetch"}
      </Link>
    </Button>
  );
}

type RetrievalTrial = {
  name: string;
  slug: string;
  need: string;
  source: string;
  trial: string;
};

export function SaveRetrievalTrial({ name, slug, need, source, trial }: RetrievalTrial) {
  const decision = [
    `# ${name} evaluation brief`,
    `Job: ${need}`,
    `Maintainer source: ${source}`,
    `Proposed trial: ${trial}`,
    "## Decision record",
    "- Evaluator and date:\n- Pinned server and client versions:\n- Approved fixture URL:\n- Actual output and usage: NOT RUN\n- Decision and reason:\n- Reviewer:",
    "Compare alternatives: https://everymcp.com/blog/mcp-servers-for-web-scraping#choose-approach",
    "Review the $49 one-time kit sample and current availability: https://everymcp.com/pricing#kit-preview",
  ].join("\n\n");
  return (
    <div className="mt-3">
      <p className="text-sm leading-7">{trial}</p>
      <Button asChild variant="outline" className="mt-2 h-auto whitespace-normal py-2">
        <a download={`everymcp-${slug}-trial.md`} href={`data:text/markdown;charset=utf-8,${encodeURIComponent(decision)}`} onClick={() => recordIntent("trial", slug)}>
          Save the {name} trial brief
        </a>
      </Button>
    </div>
  );
}
