import { NextResponse } from "next/server";

import {
  appendComplianceEvent,
  type ComplianceEvent,
} from "@/lib/veritas/compliance";

export const runtime = "nodejs";

type LogRequest = Partial<ComplianceEvent>;

function getSourceIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() ?? "unknown";
  }

  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as LogRequest;

    if (!payload.eventType) {
      return NextResponse.json(
        { error: "eventType is required for compliance logging." },
        { status: 400 },
      );
    }

    const event: ComplianceEvent = {
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      eventType: payload.eventType,
      correlationId: payload.correlationId,
      jurisdiction: payload.jurisdiction,
      issueType: payload.issueType,
      urgency: payload.urgency,
      decision: payload.decision,
      severity: payload.severity,
      providerMode: payload.providerMode,
      localSignals: payload.localSignals,
      providerSignals: payload.providerSignals,
      narrativePreview: payload.narrativePreview?.slice(0, 280),
      sourceIp: getSourceIp(request),
      userAgent: request.headers.get("user-agent") ?? "unknown",
    };

    const logPath = await appendComplianceEvent(event);

    return NextResponse.json({
      ok: true,
      id: event.id,
      logPath,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to append compliance event.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
