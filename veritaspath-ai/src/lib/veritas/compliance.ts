import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

export type ComplianceEvent = {
  id: string;
  at: string;
  eventType: "redflag_detected" | "redflag_reviewed" | "redflag_safe";
  correlationId?: string;
  jurisdiction?: string;
  issueType?: string;
  urgency?: string;
  decision?: "SAFE" | "RED_FLAG";
  severity?: "none" | "elevated" | "critical";
  providerMode?: "dual" | "single" | "offline" | "skipped";
  localSignals?: string[];
  providerSignals?: Array<{ provider: string; flagged: boolean; available: boolean }>;
  narrativePreview?: string;
  sourceIp?: string;
  userAgent?: string;
};

const DEFAULT_FILE_NAME = "redflag-events.ndjson";

function resolveRepoLogPath(): string {
  const repoRoot = path.resolve(process.cwd(), "..");
  const fileName = process.env.REDFLAG_LOG_FILE_NAME ?? DEFAULT_FILE_NAME;
  return path.join(repoRoot, "logs", fileName);
}

export async function appendComplianceEvent(event: ComplianceEvent): Promise<string> {
  const logPath = resolveRepoLogPath();
  await mkdir(path.dirname(logPath), { recursive: true });
  await appendFile(logPath, `${JSON.stringify(event)}\n`, "utf8");
  return logPath;
}
