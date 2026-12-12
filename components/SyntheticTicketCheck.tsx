"use client";

import { useState } from "react";
import Link from "next/link";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

const tickets = [
  { id: "T1", open: true },
  { id: "T2", open: false },
  { id: "T3", open: true },
];
const reference = tickets.filter((ticket) => ticket.open).map((ticket) => ticket.id);
const outputs = [
  { label: "Connector A", ids: ["T3", "T1"] },
  { label: "Connector B", ids: ["T1", "T2"] },
];

export function SyntheticTicketCheck() {
  const [coverage, setCoverage] = useState("complete");

  return (
    <section aria-labelledby="ticket-check" className="not-prose my-6 rounded-lg border border-border p-5">
      <h3 id="ticket-check" className="scroll-mt-24 text-lg font-semibold">Check which connector returned the open tickets</h3>
      <p className="mt-2 text-sm">Synthetic queue: T1 open, T2 closed, T3 open. The task asks for the IDs of all open tickets.</p>
      <label htmlFor="ticket-coverage" className="mb-1 mt-4 block text-sm font-medium">Coverage reported for these example outputs</label>
      <NativeSelect id="ticket-coverage" value={coverage} onChange={(event) => setCoverage(event.target.value)}>
        <NativeSelectOption value="complete">Complete</NativeSelectOption>
        <NativeSelectOption value="unknown">Unknown</NativeSelectOption>
      </NativeSelect>
      <ul aria-live="polite" className="mt-4 space-y-3 text-sm">
        {outputs.map(({ label, ids }) => {
          const missing = reference.filter((id) => !ids.includes(id));
          const unexpected = ids.filter((id) => !reference.includes(id));
          const difference = [
            ...unexpected.map((id) => `Includes closed ticket ${id}.`),
            ...missing.map((id) => `${id} is absent from this output.`),
          ].join(" ");
          const verdict = difference || (coverage === "complete"
            ? "Matches all open ticket IDs."
            : "The visible IDs match. Unknown coverage keeps the result unverified.");
          return (
            <li key={label}>
              <strong>{label}</strong> returned {ids.length} rows ({ids.join(", ")}).
              <span className="block">{verdict}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground">Use a known reference and compare the IDs before relying on a row count. These outputs are illustrative.</p>
      <Link className="mt-3 inline-block text-sm font-semibold text-primary underline" href="/tools/connector-regression">Run a regression test on two saved exports</Link>
      <p className="mt-3 text-sm">Checking a version upgrade? <Link className="font-semibold text-primary underline" href="/starter-kit/connector-upgrade-replay">Decide whether to ship Adapter 5 using two paginated cases</Link>.</p>
    </section>
  );
}
