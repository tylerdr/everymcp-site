export type Coverage = "unknown" | "partial" | "complete";
export type Fixture = { format: "everymcp.csv-reference.v1"; task: string; key: string; expectedCsv: string };
export const maxCsvLength = 200_000;
export const maxFixtureBytes = 2_000_000;
export const exampleFixture: Fixture = {
  format: "everymcp.csv-reference.v1",
  task: "List open tickets and their assigned team",
  key: "ticket_id",
  expectedCsv: "ticket_id,status,team\nT1,open,Support\nT3,open,Data",
};
export const exampleExport = "ticket_id,status,team\nT1,open,Billing\nT2,closed,Support";

// Read quoted CSV cells as text, retaining meaningful whitespace and leading zeroes.
export function readCsv(input: string, key: string) {
  if (input.length > maxCsvLength) throw new Error("Use a smaller fixture (up to 200,000 characters per CSV).");
  const csv = input.replace(/^\uFEFF/, "");
  const records: string[][] = [];
  let row: string[] = [], cell = "";
  let quoted = false, closed = false, pending = false;
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i];
    pending = true;
    if (quoted) {
      if (ch === '"' && csv[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') { quoted = false; closed = true; }
      else cell += ch;
    } else if (ch === ",") {
      row.push(cell); cell = ""; closed = false;
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && csv[i + 1] === "\n") i++;
      row.push(cell); records.push(row);
      row = []; cell = ""; closed = false; pending = false;
    } else if (ch === '"' && !cell.length && !closed) {
      quoted = true;
    } else if (ch === '"' || closed) {
      throw new Error("Invalid CSV quoting. Double a quote inside a quoted cell.");
    } else {
      cell += ch;
    }
  }
  if (quoted) throw new Error("A quoted CSV field was left open.");
  if (pending) { row.push(cell); records.push(row); }
  const headers = records.shift() ?? [];
  if (!headers.length || headers.some(h => !h.trim()) || new Set(headers).size !== headers.length)
    throw new Error("Provide a header row with distinct, nonblank column names.");
  const keyIndex = headers.indexOf(key);
  if (keyIndex < 0) throw new Error("The key column must appear in both CSV headers.");
  const rows = new Map<string, string[]>();
  for (const [i, values] of records.entries()) {
    if (values.length !== headers.length) throw new Error(`Record ${i + 1} has a different number of fields from its header.`);
    const id = values[keyIndex];
    if (!id.trim() || rows.has(id)) throw new Error(`Record ${i + 1} has a blank or duplicate key. Use one row per key.`);
    rows.set(id, values);
  }
  return { headers, rows };
}

export function readFixture(text: string): Fixture {
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new Error("This file is not valid fixture JSON."); }
  if (parsed?.format !== exampleFixture.format || typeof parsed.task !== "string" || !parsed.task.trim() ||
      typeof parsed.key !== "string" || !parsed.key.trim() || typeof parsed.expectedCsv !== "string")
    throw new Error("Choose an EveryMCP CSV reference fixture with its task, key and expected export.");
  readCsv(parsed.expectedCsv, parsed.key);
  return { format: exampleFixture.format, task: parsed.task, key: parsed.key, expectedCsv: parsed.expectedCsv };
}

export function compareExports(fixture: Fixture, observedCsv: string, coverage: Coverage) {
  if (!fixture.task.trim()) throw new Error("Name the task before comparing exports.");
  const expected = readCsv(fixture.expectedCsv, fixture.key);
  const observed = readCsv(observedCsv, fixture.key);
  const observedIndex = new Map(observed.headers.map((field, i) => [field, i]));
  const expectedFields = new Set(expected.headers);
  const missingColumns = expected.headers.filter(h => !observedIndex.has(h));
  const newColumns = observed.headers.filter(h => !expectedFields.has(h));
  const missingKeys = [...expected.rows.keys()].filter(k => !observed.rows.has(k));
  const newKeys = [...observed.rows.keys()].filter(k => !expected.rows.has(k));
  const changes: { key: string; field: string; expected: string; observed: string }[] = [];
  for (const [key, before] of expected.rows) {
    const after = observed.rows.get(key);
    if (!after) continue;
    expected.headers.forEach((field, i) => {
      const j = observedIndex.get(field);
      if (j !== undefined && before[i] !== after[j]) changes.push({ key, field, expected: before[i], observed: after[j] });
    });
  }
  const differences = missingColumns.length + newColumns.length + missingKeys.length + newKeys.length + changes.length;
  const verdict = differences ? "Differences in this export" : coverage === "complete" ? "Complete reference match" : "Coverage unverified";
  return { task: fixture.task, key: fixture.key, coverage, expectedRows: expected.rows.size, observedRows: observed.rows.size,
    verdict, missingColumns, newColumns, missingKeys, newKeys, changes };
}
