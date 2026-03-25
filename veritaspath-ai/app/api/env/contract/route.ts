import { NextResponse } from "next/server";

import { getEnvContractStatus, getOptionalEnv } from "@/lib/env";

export const runtime = "nodejs";

export async function GET() {
  const status = getEnvContractStatus();
  const optional = getOptionalEnv();

  return NextResponse.json({
    at: new Date().toISOString(),
    required: status,
    optional,
  });
}
