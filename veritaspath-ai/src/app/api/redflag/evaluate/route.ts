import { NextResponse } from "next/server";

import { evaluateRedFlagIntake } from "@/lib/veritas/redflag";
import type { IntakePayload } from "@/lib/veritas/types";

export const runtime = "nodejs";

type EvaluateRequest = Partial<IntakePayload>;

function normalizeInput(payload: EvaluateRequest): IntakePayload {
  return {
    name: (payload.name ?? "").trim(),
    jurisdiction: (payload.jurisdiction ?? "").trim(),
    issueType: (payload.issueType ?? "General legal issue").trim(),
    urgency:
      payload.urgency === "today" ||
      payload.urgency === "this-week" ||
      payload.urgency === "planning"
        ? payload.urgency
        : "planning",
    narrative: (payload.narrative ?? "").trim(),
  };
}

export async function POST(request: Request) {
  try {
    const json = (await request.json()) as EvaluateRequest;
    const intake = normalizeInput(json);

    if (intake.jurisdiction.length < 2 || intake.narrative.length < 10) {
      return NextResponse.json(
        {
          error:
            "Jurisdiction and narrative are required (minimum 10 narrative characters).",
        },
        { status: 400 },
      );
    }

    const evaluation = await evaluateRedFlagIntake(intake);

    return NextResponse.json({
      correlationId: crypto.randomUUID(),
      at: new Date().toISOString(),
      ...evaluation,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Unable to evaluate intake for red flags.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
