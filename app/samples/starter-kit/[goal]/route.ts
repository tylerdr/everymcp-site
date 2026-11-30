import { buildStarterKitSample } from "@/lib/starter-kit";
import { isStackGoalId, stackGoals } from "@/lib/stack-planner";

export const dynamicParams = false;

export function generateStaticParams() {
  return stackGoals.map(({ id }) => ({ goal: id }));
}

export function GET(_request: Request, { params }: { params: { goal: string } }) {
  if (!isStackGoalId(params.goal)) return new Response(null, { status: 404 });
  return new Response(buildStarterKitSample(params.goal), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="everymcp-${params.goal}-sample.md"`,
    },
  });
}
