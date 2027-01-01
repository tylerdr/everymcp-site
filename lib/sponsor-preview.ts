import { products } from "@/lib/products";

export const placementFee = products.sponsor.amount / 100;

export const developerTasks = [
  {
    job: "Review a pull request",
    decision: "Can the team inspect changed files with read-only repository access?",
    copy: "Check which pull request details your agent can read before granting repository access."
  },
  {
    job: "Diagnose a failed build",
    decision: "Can the team find the failing step without giving an agent permission to rerun jobs?",
    copy: "Trace a failed build to its first error before deciding whether to rerun it."
  },
  {
    job: "Find version-specific API docs",
    decision: "Can the team check an example against the installed SDK version?",
    copy: "Compare an API example with the documentation for the SDK version in your project."
  }
];

export function developmentBrief(template: string, task: (typeof developerTasks)[number]) {
  return template
    .replace("category or comparison page URL:", "category or comparison page URL: https://everymcp.com/category/development-tools")
    .replace("Developer's job on that page:", "Developer's job on that page: " + task.job)
    .replace("Decision your product helps them make:", "Decision your product helps them make: " + task.decision)
    .replace("One sentence of proposed placement copy:", "One sentence of proposed placement copy: " + task.copy);
}

// Work in cents and hundredths of a percent so exact thresholds stay exact.
function hundredths(value: string) {
  const decimal = value.trim().replace(",", ".");
  if (!/^(?:\d+|\d*\.\d{1,2})$/.test(decimal)) return null;
  const [whole, fraction = ""] = decimal.split(".");
  const units = Number(whole + fraction.padEnd(2, "0"));
  return Number.isSafeInteger(units) && units > 0 ? units : null;
}

export function breakEven(margin: string, conversion: string) {
  const cents = hundredths(margin);
  const rate = hundredths(conversion);
  const invalidMargin = margin !== "" && cents === null;
  const invalidRate = conversion !== "" && (rate === null || rate > 10000);
  const customers = cents ? Math.ceil(products.sponsor.amount / cents) : null;
  const leads = customers && rate && !invalidRate ? Math.ceil(customers * 10000 / rate) : null;

  return { customers, leads, invalidMargin, invalidRate };
}
