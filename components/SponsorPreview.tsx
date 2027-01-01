"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { breakEven, developerTasks, developmentBrief, placementFee } from "@/lib/sponsor-preview";

export function SponsorPreview({ template }: { template: string }) {
  const [interactive, setInteractive] = useState(false);
  const [taskIndex, setTaskIndex] = useState(0);
  const [margin, setMargin] = useState("");
  const [conversion, setConversion] = useState("");
  useEffect(() => setInteractive(true), []);

  const task = developerTasks[taskIndex];
  const brief = developmentBrief(template, task);
  const { customers, leads, invalidMargin, invalidRate } = breakEven(margin, conversion);

  return (
    <section
      id="development-tools"
      aria-labelledby="placement-heading"
      className="min-w-0 scroll-mt-32 space-y-5 rounded-3xl border border-border bg-background p-6 shadow-soft sm:p-8 lg:row-span-2"
    >
      <header>
        <h2 id="placement-heading" className="text-2xl font-extrabold tracking-tight">Preview a Development Tools placement</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Choose a task to preview a message for the <a className="font-semibold text-primary underline" href="/category/development-tools">Development Tools listings</a>. Availability, wording and fee require approval.
        </p>
      </header>

      <div>
        <label htmlFor="developer-task" className="text-sm font-semibold">Developer task</label>
        <NativeSelect id="developer-task" className="mt-1 text-base" disabled={!interactive}
          value={taskIndex} onChange={(event) => setTaskIndex(Number(event.target.value))}
        >
          {developerTasks.map(({ job }, index) => (
            <NativeSelectOption value={index} key={job}>{job}</NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      <div aria-live="polite" className="space-y-3 text-sm leading-6">
        <p>{task.decision}</p>
        <div className="rounded-xl border border-primary/30 bg-accent/50 p-4">
          <p className="text-xs font-bold text-primary">Sponsored · Example only</p>
          <p className="mt-2 text-base font-bold">Your product name</p>
          <p>{task.copy}</p>
        </div>
      </div>

      <fieldset disabled={!interactive} className="min-w-0 space-y-3 border-t border-border pt-5">
        <legend className="text-lg font-bold">What would cover the ${placementFee} starting fee?</legend>
        <p id="margin-help" className="text-sm leading-6 text-muted-foreground">
          Use what you keep from one new customer after variable costs, before the placement fee.
        </p>
        <div>
          <label htmlFor="customer-margin" className="text-sm font-semibold">Contribution per customer (USD)</label>
          <Input id="customer-margin" inputMode="decimal" autoComplete="off" className="mt-1 text-base" value={margin}
            onChange={(event) => setMargin(event.target.value)} aria-invalid={invalidMargin} aria-describedby="margin-help margin-error" />
          <p id="margin-error" className="text-sm text-destructive" aria-live="polite">
            {invalidMargin && "Enter a positive amount with up to two decimal places."}
          </p>
        </div>
        <div>
          <label htmlFor="lead-conversion" className="text-sm font-semibold">Qualified leads that become customers (%, optional)</label>
          <Input id="lead-conversion" inputMode="decimal" autoComplete="off" className="mt-1 text-base" value={conversion}
            onChange={(event) => setConversion(event.target.value)} aria-invalid={invalidRate} aria-describedby="conversion-error" />
          <p id="conversion-error" className="text-sm text-destructive" aria-live="polite">
            {invalidRate && "Enter a percentage from 0.01 to 100 with up to two decimal places."}
          </p>
        </div>
        <noscript>Enable JavaScript to change tasks and calculate a target. The example brief is ready to download.</noscript>
        <output className="block rounded-xl bg-muted p-4 text-sm leading-6 empty:hidden" aria-live="polite" aria-atomic="true">
          {customers ? (
            <>
              <strong>{customers.toLocaleString("en-US")} new paying {customers === 1 ? "customer" : "customers"}</strong> to cover ${placementFee}.
              {leads && <> At your rate, plan for {leads.toLocaleString("en-US")} qualified {leads === 1 ? "lead" : "leads"}, rounded up.</>}
            </>
          ) : interactive && "Enter your contribution to see the minimum number of new customers."}
        </output>
        <p className="text-xs leading-5 text-muted-foreground">These are targets based on your inputs. Traffic and leads are never guaranteed.</p>
      </fieldset>

      <div>
        <Button asChild className="h-auto whitespace-normal py-3 text-center">
          <a download="everymcp-development-tools-brief.md" href={`data:text/markdown;charset=utf-8,${encodeURIComponent(brief)}`}>
            Download the Development Tools brief
          </a>
        </Button>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The page, task, decision and sample copy go into the brief. Your figures stay in this tab.
        </p>
      </div>
    </section>
  );
}
