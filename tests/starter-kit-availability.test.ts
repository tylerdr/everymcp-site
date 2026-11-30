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

it.each([
  { state: "unavailable", ready: undefined },
  { state: "partially configured", ready: false },
  { state: "ready", ready: true }
])("shows consistent homepage and pricing actions when $state", async ({ ready }) => {
  binding.mockReturnValue(ready === undefined ? null : { ready: async () => ready });
  const home = renderToStaticMarkup(await Home());
  const pricing = renderToStaticMarkup(await PricingPage({}));
  expect(home).toContain('href="/plan"');
  expect(pricing).toContain('href="/plan"');
  expect(pricing).toContain('id="kit-preview"');
  expect(pricing).toContain("Sample from the paid packet");
  expect(home).toContain(ready ? 'href="/pricing#starter-kit"' : 'href="/pricing#kit-preview"');
  expect(home.includes("Get the $49 starter kit")).toBe(ready === true);
  expect(home.includes("checkout temporarily closed")).toBe(ready !== true);
  expect(pricing.includes("Get the starter kit")).toBe(ready === true);
  expect(pricing.includes("Checkout is temporarily closed")).toBe(ready !== true);
});
