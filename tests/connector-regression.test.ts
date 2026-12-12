import { describe, expect, it } from "vitest";
import { compareExports, readCsv, readFixture, exampleFixture, exampleExport } from "../lib/connector-regression";

describe("local connector export regression", () => {
  it("identifies same-count row substitutions and a changed field", () => {
    const result = compareExports(exampleFixture, exampleExport, "complete");
    expect(result).toMatchObject({ expectedRows: 2, observedRows: 2, missingKeys: ["T3"], newKeys: ["T2"],
      changes: [{ key: "T1", field: "team", expected: "Support", observed: "Billing" }] });
  });
  it("retests a saved fixture with reordered rows and columns", () => {
    const fixture = readFixture(JSON.stringify(exampleFixture));
    const second = "team,ticket_id,status\r\nData,T3,open\r\nSupport,T1,open\r\n";
    expect(compareExports(fixture, second, "complete").verdict).toBe("Complete reference match");
    for (const coverage of ["partial", "unknown"] as const) expect(compareExports(fixture, second, coverage).verdict).toBe("Coverage unverified");
  });
  it("distinguishes missing columns and empty cells", () => {
    expect(compareExports(exampleFixture, "ticket_id,team,new\nT1,,open", "unknown")).toMatchObject({
      missingColumns: ["status"], newColumns: ["new"], changes: [{ key: "T1", field: "team", expected: "Support", observed: "" }] });
  });
  it("handles quoted CSV, BOM, multiline values, escaped quotes and literal keys", () => {
    const parsed = readCsv('\uFEFFid,v\r\n001,"a,b\n""x"""\r\n__proto__,ok','id');
    expect(parsed.rows.get("001")).toEqual(["001",'a,b\n"x"']);
    expect(parsed.rows.get("__proto__")).toEqual(["__proto__","ok"]);
  });
  it.each(['id,id\na,b','id\na\na','id,name\nx','id\n""','id\n"x','id\n"x"y','name\na','id\n\n'])("rejects ambiguous CSV %s", csv => {
    expect(() => readCsv(csv, "id")).toThrow();
  });
  it("checks a known empty export and refuses an unversioned fixture", () => {
    expect(compareExports({ ...exampleFixture, expectedCsv: "ticket_id" }, "ticket_id", "complete").verdict).toBe("Complete reference match");
    expect(() => readFixture(JSON.stringify({ ...exampleFixture, format: "unknown" }))).toThrow();
  });
});
