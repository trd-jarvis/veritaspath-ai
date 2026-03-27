"use client";

import { useState } from "react";

import type {
  IntakePayload,
  RedFlagEvaluationResponse,
} from "@/lib/veritas/types";

const ISSUE_TYPES = [
  "Family law",
  "Housing",
  "Employment",
  "Consumer dispute",
  "Criminal defense",
  "Immigration",
  "Other",
] as const;

const JURISDICTIONS = [
  "California",
  "Texas",
  "Florida",
  "New York",
  "Illinois",
  "Other",
] as const;

const INITIAL_INTAKE: IntakePayload = {
  name: "",
  jurisdiction: "California",
  issueType: "Family law",
  urgency: "planning",
  narrative: "",
};

type ComplianceState = "idle" | "sent" | "failed";

export function SimulatorIntake() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [intake, setIntake] = useState<IntakePayload>(INITIAL_INTAKE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<RedFlagEvaluationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [complianceState, setComplianceState] = useState<ComplianceState>("idle");

  async function logComplianceEvent(data: RedFlagEvaluationResponse, form: IntakePayload) {
    const payload = {
      eventType: data.flagged ? "redflag_detected" : "redflag_safe",
      correlationId: data.correlationId,
      jurisdiction: form.jurisdiction,
      issueType: form.issueType,
      urgency: form.urgency,
      decision: data.decision,
      severity: data.severity,
      providerMode: data.providerMode,
      localSignals: data.localSignals.map((signal) => signal.label),
      providerSignals: data.providerSignals.map((signal) => ({
        provider: signal.provider,
        flagged: signal.flagged,
        available: signal.available,
      })),
      narrativePreview: form.narrative.slice(0, 280),
    };

    const response = await fetch("/api/redflag/log", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Compliance logging failed");
    }
  }

  async function submitIntake() {
    setError(null);
    setIsSubmitting(true);
    setComplianceState("idle");

    try {
      const response = await fetch("/api/redflag/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(intake),
      });

      const json = (await response.json()) as RedFlagEvaluationResponse & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(json.error ?? "Unable to evaluate red flags");
      }

      setResult(json);
      setStep(3);

      try {
        await logComplianceEvent(json, intake);
        setComplianceState("sent");
      } catch {
        setComplianceState("failed");
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unexpected simulator error",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const canAdvanceStepOne = intake.jurisdiction.trim().length > 1;
  const canSubmitStepTwo = intake.narrative.trim().length >= 10;

  return (
    <div className="vp-glass rounded-3xl border border-white/60 p-6 shadow-2xl shadow-slate-900/10 sm:p-8">
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { id: 1, label: "Intake" },
          { id: 2, label: "Narrative" },
          { id: 3, label: "Decision" },
        ].map((item) => {
          const active = step === item.id;
          const done = step > item.id;

          return (
            <div
              className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : done
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-white/80 text-slate-500"
              }`}
              key={item.id}
            >
              Step {item.id}: {item.label}
            </div>
          );
        })}
      </div>

      {step === 1 ? (
        <div className="grid gap-5">
          <label className="grid gap-2 text-sm text-slate-700">
            Client name (optional)
            <input
              className="rounded-xl border border-slate-300 bg-white px-3 py-2"
              onChange={(event) =>
                setIntake((current) => ({ ...current, name: event.target.value }))
              }
              placeholder="Jane Doe"
              value={intake.name}
            />
          </label>

          <label className="grid gap-2 text-sm text-slate-700">
            Jurisdiction
            <select
              className="rounded-xl border border-slate-300 bg-white px-3 py-2"
              onChange={(event) =>
                setIntake((current) => ({
                  ...current,
                  jurisdiction: event.target.value,
                }))
              }
              value={intake.jurisdiction}
            >
              {JURISDICTIONS.map((jurisdiction) => (
                <option key={jurisdiction} value={jurisdiction}>
                  {jurisdiction}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-sm text-slate-700">
            Matter type
            <select
              className="rounded-xl border border-slate-300 bg-white px-3 py-2"
              onChange={(event) =>
                setIntake((current) => ({ ...current, issueType: event.target.value }))
              }
              value={intake.issueType}
            >
              {ISSUE_TYPES.map((issueType) => (
                <option key={issueType} value={issueType}>
                  {issueType}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-sm text-slate-700">
            Urgency
            <select
              className="rounded-xl border border-slate-300 bg-white px-3 py-2"
              onChange={(event) =>
                setIntake((current) => ({
                  ...current,
                  urgency: event.target.value as IntakePayload["urgency"],
                }))
              }
              value={intake.urgency}
            >
              <option value="today">Needs action today</option>
              <option value="this-week">Needs action this week</option>
              <option value="planning">Planning / not urgent</option>
            </select>
          </label>

          <div className="flex justify-end">
            <button
              className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!canAdvanceStepOne}
              onClick={() => setStep(2)}
              type="button"
            >
              Continue to narrative
            </button>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="grid gap-4">
          <label className="grid gap-2 text-sm text-slate-700">
            Describe what happened
            <textarea
              className="min-h-40 rounded-2xl border border-slate-300 bg-white px-3 py-2"
              onChange={(event) =>
                setIntake((current) => ({ ...current, narrative: event.target.value }))
              }
              placeholder="Include timeline, safety concerns, and immediate deadlines."
              value={intake.narrative}
            />
          </label>

          <p className="text-xs text-slate-500">
            Emergency situations should be routed to immediate support resources first.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              onClick={() => setStep(1)}
              type="button"
            >
              Back
            </button>
            <button
              className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!canSubmitStepTwo || isSubmitting}
              onClick={submitIntake}
              type="button"
            >
              {isSubmitting ? "Evaluating..." : "Run safety screening"}
            </button>
          </div>
        </div>
      ) : null}

      {step === 3 && result ? (
        <div className="grid gap-5">
          <div
            className={`rounded-2xl border p-4 ${
              result.flagged
                ? "border-rose-300 bg-rose-50"
                : "border-emerald-300 bg-emerald-50"
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Screening decision
            </p>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {result.flagged
                ? "Red flag detected: immediate escalation path"
                : "No immediate red flag detected"}
            </p>
            <p className="mt-2 text-sm text-slate-700">{result.summary}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Local signals
              </p>
              <p className="mt-2 text-sm text-slate-700">
                {result.localSignals.length > 0
                  ? result.localSignals.map((signal) => signal.label).join("; ")
                  : "No local emergency keywords matched."}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Provider mode
              </p>
              <p className="mt-2 text-sm text-slate-700">{result.providerMode}</p>
              <div className="mt-2 space-y-2 text-xs text-slate-500">
                {result.providerSignals.length > 0 ? (
                  result.providerSignals.map((signal) => (
                    <div key={signal.provider} className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                      <p className="font-semibold text-slate-700">
                        {signal.provider}: {signal.flagged ? "RED_FLAG" : "SAFE"}
                        {signal.available ? "" : " (unavailable)"}
                      </p>
                      {signal.reason ? <p className="mt-1">Reason: {signal.reason}</p> : null}
                      {signal.sources && signal.sources.length > 0 ? (
                        <p className="mt-1">Sources: {signal.sources.join("; ")}</p>
                      ) : null}
                      {signal.error ? <p className="mt-1">Error: {signal.error}</p> : null}
                    </div>
                  ))
                ) : (
                  <p>Provider analysis skipped due to short narrative.</p>
                )}
              </div>
            </div>
          </div>

          {result.hotlines.length > 0 ? (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-900">
                Emergency resources
              </p>
              <div className="mt-3 grid gap-3">
                {result.hotlines.map((hotline) => (
                  <a
                    className="rounded-xl border border-amber-200 bg-white p-3 text-sm text-slate-800 hover:border-amber-400"
                    href={hotline.href}
                    key={hotline.label}
                    rel="noreferrer"
                    target={hotline.href.startsWith("http") ? "_blank" : undefined}
                  >
                    <p className="font-semibold">{hotline.label}</p>
                    <p className="text-xs text-slate-500">{hotline.phone}</p>
                    <p className="mt-1 text-xs text-slate-600">{hotline.description}</p>
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            Compliance event: {complianceState === "sent" ? "logged" : complianceState}
            {" · "}
            Correlation ID: {result.correlationId}
          </div>

          <div className="flex justify-between">
            <button
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              onClick={() => setStep(2)}
              type="button"
            >
              Edit narrative
            </button>
            <button
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
              onClick={() => {
                setIntake(INITIAL_INTAKE);
                setResult(null);
                setError(null);
                setComplianceState("idle");
                setStep(1);
              }}
              type="button"
            >
              Start new simulation
            </button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </p>
      ) : null}
    </div>
  );
}
