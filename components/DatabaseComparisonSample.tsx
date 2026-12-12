"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DatabaseComparisonSample({ sample }: { sample: string }) {
  const [task, setTask] = useState("");

  function downloadComparison() {
    const namedTask = task.trim();
    if (!namedTask) return;

    const record = [
      "## Your database connector comparison",
      "",
      "Installation task:",
      "",
      `    ${namedTask}`,
      "",
      "Expected read-only result:",
      "",
      "| Shortlisted connector | Observed result | Keep or stop, and why? |",
      "| --- | --- | --- |",
      "| | | |",
      "| | | |",
    ].join("\n");
    const file = new Blob([sample, "\n\n", record, "\n"], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "everymcp-database-comparison.md";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section aria-labelledby="compare-database-task" className="not-prose my-6 rounded-lg border border-border p-5">
      <h3 id="compare-database-task" className="font-semibold">Try both connectors on the same task</h3>
      <p className="my-2 text-sm text-muted-foreground">
        Add your task to the free kit sample, then record the expected result and each connector’s answer in the downloaded file.
      </p>
      <label htmlFor="database-task" className="text-sm font-medium">Your installation task</label>
      <Input
        id="database-task"
        className="mt-1"
        placeholder="List the open ticket IDs in a read-only test dataset"
        autoComplete="off"
        value={task}
        onChange={(event) => setTask(event.target.value)}
      />
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <Button type="button" disabled={!task.trim()} onClick={downloadComparison}>Download with my task</Button>
        <a className="text-sm text-primary underline" href="/samples/starter-kit/analyze-data" download>Download the standard sample</a>
      </div>
    </section>
  );
}
