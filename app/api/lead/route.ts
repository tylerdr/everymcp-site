import { NextResponse } from "next/server";
import { captureLead, isLeadCaptureConfigured, LEAD_FOLLOW_UP_PATH, LEAD_RESOURCE_PATH, parseLeadInput } from "@/lib/lead-capture";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    { available: isLeadCaptureConfigured() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Send a valid request body." }, { status: 400 });
  }

  const parsed = parseLeadInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  }

  const result = await captureLead(parsed.value);
  if (result.status === "captured" || result.status === "already_captured") {
    return NextResponse.json({
      ok: true,
      confirmation: {
        status: result.status === "captured" ? "confirmed" : "already_registered",
        resourcePath: LEAD_RESOURCE_PATH,
        followUpPath: LEAD_FOLLOW_UP_PATH,
        transactional: true
      }
    });
  }

  if (result.status === "outcome_unknown") {
    return NextResponse.json(
      {
        ok: false,
        saved: null,
        retryable: true,
        resourcePath: LEAD_RESOURCE_PATH,
        error: "We could not confirm whether your request was saved. If you retry, use the same details."
      },
      { status: 503, headers: { "Retry-After": "10" } }
    );
  }

  const unconfigured = result.reason === "unconfigured";
  return NextResponse.json(
    {
      ok: false,
      saved: false,
      retryable: result.retryable,
      resourcePath: LEAD_RESOURCE_PATH,
      ...(unconfigured && { available: false }),
      error: unconfigured ? "Online inquiries are unavailable." : "The inquiry service declined this request."
    },
    { status: 503 }
  );
}
