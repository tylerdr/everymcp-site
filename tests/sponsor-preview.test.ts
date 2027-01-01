import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { breakEven, developerTasks, developmentBrief, placementFee } from "@/lib/sponsor-preview";

describe("sponsor break-even at the published starting price", () => {
  it("waits for a contribution and never assumes a conversion rate", () => {
    expect(placementFee).toBe(500);
    expect(breakEven("", "")).toEqual({ customers: null, leads: null, invalidMargin: false, invalidRate: false });
    expect(breakEven("", "25").leads).toBeNull();
    expect(breakEven("125", "")).toMatchObject({ customers: 4, leads: null, invalidRate: false });
  });

  it.each([
    ["100", "20", 5, 25],
    ["124.99", "12.5", 5, 40],
    ["166,67", "33,33", 3, 10],
    ["500.01", "100", 1, 1],
    ["0.01", ".01", 50000, 500000000]
  ])("rounds up customers before converting %s USD at %s percent", (margin, rate, customers, leads) => {
    expect(breakEven(margin, rate)).toEqual({ customers, leads, invalidMargin: false, invalidRate: false });
  });

  it.each(["0", "-1", "1.234", " ", "1e3", "1,000", "NaN", "Infinity"])("rejects %s as a financial input", (value) => {
    expect(breakEven(value, "25")).toMatchObject({ customers: null, leads: null, invalidMargin: true });
    expect(breakEven("125", value)).toMatchObject({ customers: 4, leads: null, invalidRate: true });
  });

  it("keeps the customer target while rejecting a rate above 100%", () => {
    expect(breakEven("80", "100.01")).toMatchObject({ customers: 7, leads: null, invalidRate: true });
  });
});

describe("Development Tools proposal", () => {
  const template = readFileSync("public/samples/directory-sponsor-brief.md", "utf8");

  it.each(developerTasks)("fills only the selected context for $job", (task) => {
    const brief = developmentBrief(template, task);
    expect(brief).toContain("category or comparison page URL: https://everymcp.com/category/development-tools");
    expect(brief).toContain("Developer's job on that page: " + task.job);
    expect(brief).toContain("Decision your product helps them make: " + task.decision);
    expect(brief).toContain("One sentence of proposed placement copy: " + task.copy);
    expect(brief).toContain("Product name and public product URL:\n");
    expect(brief.slice(brief.indexOf("For a business inquiry"))).toBe(template.slice(template.indexOf("For a business inquiry")));
  });
});
