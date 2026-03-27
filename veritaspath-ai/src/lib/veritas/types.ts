import type { Hotline } from "@/lib/veritas/hotlines";

export type IntakePayload = {
  name: string;
  jurisdiction: string;
  issueType: string;
  urgency: "today" | "this-week" | "planning";
  narrative: string;
};

export type LocalSignal = {
  label: string;
  severity: "elevated" | "critical";
  excerpt: string;
};

export type ProviderSignal = {
  provider: "xai" | "gemini";
  available: boolean;
  flagged: boolean;
  reason?: string;
  sources?: string[];
  raw?: string;
  error?: string;
};

export type RedFlagEvaluation = {
  decision: "SAFE" | "RED_FLAG";
  flagged: boolean;
  severity: "none" | "elevated" | "critical";
  summary: string;
  localSignals: LocalSignal[];
  providerMode: "dual" | "single" | "offline" | "skipped";
  providerSignals: ProviderSignal[];
  hotlines: Hotline[];
};

export type RedFlagEvaluationResponse = RedFlagEvaluation & {
  correlationId: string;
  at: string;
};
