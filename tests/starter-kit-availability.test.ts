import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import Home from "../app/page";
import PricingPage from "../app/pricing/page";

const binding = vi.hoisted(() => vi.fn());
vi.mock("@/lib/recovery/binding", () => ({ getStarterBinding: binding }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}) }));

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

it("links to pricing, the sample and the free planner without probing buyer readiness", () => {
  binding.mockClear();
  const home = renderToStaticMarkup(Home());
  expect(binding).not.toHaveBeenCalled();
  expect(home).toContain('href="/pricing#starter-kit"');
  expect(home).toContain('href="/pricing#kit-preview"');
  expect(home).toContain('href="/plan"');
});

it.each([
  { state: "unavailable", ready: undefined },
  { state: "partially configured", ready: false },
  { state: "ready", ready: true }
])("shows the appropriate pricing action when $state", async ({ ready }) => {
  binding.mockReturnValue(ready === undefined ? null : { ready: async () => ready });
  const pricing = renderToStaticMarkup(await PricingPage({}));
  expect(pricing).toContain('href="/plan"');
  expect(pricing).toContain('id="kit-preview"');
  expect(pricing).toContain("Sample from the paid packet");
  expect(pricing.includes('href="#kit-preview"')).toBe(ready !== true);
  expect(pricing.includes("Get the starter kit")).toBe(ready === true);
  expect(pricing.includes("Checkout is temporarily closed")).toBe(ready !== true);
});
