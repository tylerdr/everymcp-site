"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { compareExports, exampleExport, exampleFixture, maxCsvLength, maxFixtureBytes, readCsv, readFixture, type Coverage, type Fixture } from "@/lib/connector-regression";

const areaStyle = "mt-1 min-h-36 w-full rounded-md border border-input bg-background p-3 font-mono text-sm text-foreground";
const labelStyle = "block text-sm font-semibold";
type Report = ReturnType<typeof compareExports>;

function download(name: string, data: unknown) {
  const href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" }));
  const link = document.createElement("a");
  link.download = name;
  link.href = href;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}

export function ConnectorRegression() {
  const [fixture, setFixture] = useState<Fixture>(exampleFixture);
  const [observed, setObserved] = useState(exampleExport);
  const [coverage, setCoverage] = useState<Coverage>("complete");
  const [report, setReport] = useState<Report | null>(null);
  const [note, setNote] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  function edit() { setReport(null); setCoverage("unknown"); setNote(""); }
  function updateFixture(update: Partial<Fixture>) { edit(); setFixture(previous => ({ ...previous, ...update })); }
  function run() {
    try { setReport(compareExports(fixture, observed, coverage)); setNote(""); }
    catch (error) { setReport(null); setNote((error as Error).message); }
  }
  function saveReference() {
    try {
      if (!fixture.task.trim()) throw new Error("Name the task before saving a reference.");
      readCsv(fixture.expectedCsv, fixture.key);
      download("everymcp-reference.json", fixture);
      setNote("Reference saved with the task, key and expected rows. Load it for your next export.");
    } catch (error) { setNote((error as Error).message); }
  }
  async function loadReference(source?: File) {
    if (!source) return;
    setLoading(true);
    try {
      if (source.size > maxFixtureBytes) throw new Error("Choose a fixture smaller than 2 MB.");
      const restored = readFixture(await source.text());
      setFixture(restored); setObserved(""); setReport(null); setCoverage("unknown");
      setNote("Reference loaded. Paste a new export and set its coverage.");
    } catch (error) { setNote((error as Error).message); }
    finally { setLoading(false); if (file.current) file.current.value = ""; }
  }

  return (
    <div className="mt-8 space-y-6">
      <fieldset disabled={loading} className="space-y-4 rounded-xl border border-border bg-background p-5">
        <legend className="px-2 font-bold">Reference and second export</legend>
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <label className={labelStyle}>Task<Input className="mt-1" maxLength={160} value={fixture.task} onChange={e => updateFixture({ task: e.target.value })} /></label>
          <label className={labelStyle}>Key column<Input className="mt-1" value={fixture.key} onChange={e => updateFixture({ key: e.target.value })} /></label>
        </div>
        <p className="text-sm text-muted-foreground">Use one row per unique key and a complete reference. Cells are compared as text. Row and column order may differ. A header alone represents zero rows.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={labelStyle} htmlFor="reference-csv">Expected CSV</label>
            <textarea id="reference-csv" className={areaStyle} spellCheck={false} value={fixture.expectedCsv} onChange={e => updateFixture({ expectedCsv: e.target.value })} />
          </div>
          <div>
            <label className={labelStyle} htmlFor="second-csv">Second export CSV</label>
            <textarea id="second-csv" className={areaStyle} spellCheck={false} value={observed} onChange={e => { edit(); setObserved(e.target.value); }} />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Up to {maxCsvLength.toLocaleString("en-US")} characters per CSV. Use quotes around fields containing commas or newlines.</p>
        <div>
          <label className={labelStyle} htmlFor="export-coverage">Second export coverage</label>
          <NativeSelect id="export-coverage" value={coverage} onChange={e => { setReport(null); setNote(""); setCoverage(e.target.value as Coverage); }}>
            <NativeSelectOption value="unknown">Unknown</NativeSelectOption>
            <NativeSelectOption value="partial">Partial</NativeSelectOption>
            <NativeSelectOption value="complete">Complete</NativeSelectOption>
          </NativeSelect>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={run}>Compare exports</Button>
          <Button type="button" variant="outline" onClick={saveReference}>Save reference fixture</Button>
          <Button type="button" variant="outline" onClick={() => file.current?.click()}>Load reference fixture</Button>
          <input ref={file} type="file" accept=".json,application/json" className="hidden" aria-label="Reference fixture file" onChange={e => void loadReference(e.target.files?.[0])} />
        </div>
      </fieldset>
      <p role="status" className="text-sm">{note || report?.verdict}</p>
      {report && (
        <section aria-labelledby="export-verdict" className="space-y-3 rounded-xl border border-border bg-background p-5">
          <h2 id="export-verdict" className="text-xl font-bold">{report.verdict}</h2>
          <p>{report.expectedRows} expected rows · {report.observedRows} observed rows · {report.coverage} coverage</p>
          {report.coverage !== "complete" && <p className="text-sm">Rows absent from this export may be outside its coverage. A complete match cannot be established.</p>}
          {([
            ["IDs absent from export", report.missingKeys], ["Unexpected IDs", report.newKeys],
            ["Missing columns", report.missingColumns], ["Added columns", report.newColumns],
          ] as const).map(([label, items]) => items.length > 0 && <p key={label} className="break-words text-sm"><strong>{label} ({items.length})</strong> {items.slice(0, 20).map(v => JSON.stringify(v)).join(", ")}{items.length > 20 && " …"}</p>)}
          {report.changes.length > 0 && <div><h3 className="font-semibold">Changed cells ({report.changes.length})</h3><ul className="mt-1 space-y-1 text-sm">
            {report.changes.slice(0, 20).map(change => <li className="break-words" key={JSON.stringify([change.key, change.field])}><strong>{change.key} · {change.field}</strong> {JSON.stringify(change.expected)} → {JSON.stringify(change.observed)}</li>)}
          </ul></div>}
          <Button type="button" variant="outline" onClick={() => download("everymcp-drift-report.json", report)}>Download full drift report</Button>
        </section>
      )}
    </div>
  );
}
