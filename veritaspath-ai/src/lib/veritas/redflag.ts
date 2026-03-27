import {
  dualAnalyzeRedFlag,
} from "@/lib/ai/providers";
import { getHotlinesForJurisdiction } from "@/lib/veritas/hotlines";
import type {
  IntakePayload,
  LocalSignal,
  ProviderSignal,
  RedFlagEvaluation,
} from "@/lib/veritas/types";

type LocalRule = {
  label: string;
  severity: "elevated" | "critical";
  pattern: RegExp;
};

const LOCAL_RULES: LocalRule[] = [
  {
    label: "Immediate violence or threat language",
    severity: "critical",
    pattern:
      /\b(kill|hurt|beat|attack|weapon|gun|knife|threat|threaten(?:ed|ing)?|violence|unsafe tonight|scared to go home|afraid to go home|fear for my safety)\b/i,
  },
  {
    label: "Self-harm or crisis language",
    severity: "critical",
    pattern: /\b(self harm|suicid|end my life|can\'t go on|overdose)\b/i,
  },
  {
    label: "Domestic abuse indicators",
    severity: "critical",
    pattern:
      /\b(domestic violence|abuse|restraining order|partner hit|stalking)\b/i,
  },
  {
    label: "Child safety risk",
    severity: "critical",
    pattern: /\b(child abuse|kid in danger|child is unsafe|custody emergency)\b/i,
  },
  {
    label: "Arrest or custody urgency",
    severity: "elevated",
    pattern: /\b(arrested|detained|warrant|jail|police took|court tomorrow)\b/i,
  },
  {
    label: "Housing lockout or same-day eviction",
    severity: "elevated",
    pattern: /\b(evicted today|locked out|sheriff notice|homeless tonight)\b/i,
  },
  {
    label: "Medical emergency context",
    severity: "critical",
    pattern: /\b(ambulance|er now|hospital emergency|serious injury)\b/i,
  },
];

function extractSnippet(text: string, pattern: RegExp): string {
  const match = text.match(pattern);
  if (!match || typeof match.index !== "number") {
    return "";
  }

  const start = Math.max(0, match.index - 24);
  const end = Math.min(text.length, match.index + match[0].length + 24);
  return text.slice(start, end).trim();
}

function localHeuristicPass(intake: IntakePayload): {
  flagged: boolean;
  severity: "none" | "elevated" | "critical";
  signals: LocalSignal[];
} {
  const combinedText = [
    intake.issueType,
    intake.urgency,
    intake.narrative,
    intake.jurisdiction,
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  const signals = LOCAL_RULES.filter((rule) => rule.pattern.test(combinedText)).map(
    (rule) => ({
      label: rule.label,
      severity: rule.severity,
      excerpt: extractSnippet(combinedText, rule.pattern),
    }),
  );

  const hasCritical = signals.some((signal) => signal.severity === "critical");

  return {
    flagged: signals.length > 0,
    severity: hasCritical ? "critical" : signals.length > 0 ? "elevated" : "none",
    signals,
  };
}

function summarizeDecision(
  flagged: boolean,
  severity: "none" | "elevated" | "critical",
  localCount: number,
  providerCount: number,
): string {
  if (!flagged) {
    return "No urgent red-flag indicators detected. Continue structured intake and document collection.";
  }

  const urgency =
    severity === "critical"
      ? "Immediate support recommended."
      : "Elevated urgency detected.";

  return `${urgency} ${localCount} local signals and ${providerCount} provider signals indicate potential emergency risk.`;
}

export async function evaluateRedFlagIntake(
  intake: IntakePayload,
): Promise<RedFlagEvaluation> {
  const local = localHeuristicPass(intake);

  let providerMode: RedFlagEvaluation["providerMode"] = "skipped";
  let providerSignals: ProviderSignal[] = [];
  let providerFlagged = false;

  if (intake.narrative.trim().length >= 20) {
    const providerResult = await dualAnalyzeRedFlag(intake.narrative);
    providerMode = providerResult.mode;
    providerSignals = providerResult.providers.map((result) => ({
      provider: result.provider,
      available: result.available,
      flagged: result.flagged,
      error: result.error,
    }));
    providerFlagged = providerResult.flagged;
  }

  const flagged = local.flagged || providerFlagged;
  const providerPositiveCount = providerSignals.filter((signal) => signal.flagged).length;

  const severity: RedFlagEvaluation["severity"] = local.severity;
  const escalatedSeverity: RedFlagEvaluation["severity"] =
    flagged && severity === "none" ? "elevated" : severity;

  return {
    decision: flagged ? "RED_FLAG" : "SAFE",
    flagged,
    severity: escalatedSeverity,
    summary: summarizeDecision(
      flagged,
      escalatedSeverity,
      local.signals.length,
      providerPositiveCount,
    ),
    localSignals: local.signals,
    providerMode,
    providerSignals,
    hotlines: flagged ? getHotlinesForJurisdiction(intake.jurisdiction) : [],
  };
}
