import type { Metadata } from "next";
import Link from "next/link";

import { getEnvContractStatus } from "@/lib/env";

export const metadata: Metadata = {
  title: "VeritasPath AI",
  description:
    "Legal-intake triage foundation with simulator red-flag routing and compliance events.",
};

const PILLARS = [
  {
    title: "Premium intake shell",
    detail:
      "Product-grade entry point focused on trust, urgency handling, and clear next actions.",
  },
  {
    title: "Simulator journey",
    detail:
      "Guided intake flow to test legal scenarios and rehearse escalation behavior.",
  },
  {
    title: "Red-flag protection",
    detail:
      "Local heuristic screening plus xAI/Gemini provider abstraction hooks.",
  },
  {
    title: "Compliance trail",
    detail:
      "Server endpoint writes NDJSON events for auditability in Milestone 1.",
  },
] as const;

export default function HomePage() {
  const env = getEnvContractStatus();
  const missingKeys = env.missing.length > 0 ? env.missing.join(", ") : "None";

  return (
    <main className="relative min-h-screen px-4 py-8 sm:px-8 sm:py-10">
      <div className="vp-grid pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="vp-glass rounded-3xl border border-white/70 p-6 shadow-2xl shadow-slate-900/10 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-500">
            VeritasPath AI · Milestone 1
          </p>
          <h1 className="vp-heading mt-4 max-w-4xl text-4xl font-semibold leading-tight text-slate-900 sm:text-6xl">
            Legal-intake triage platform foundation
          </h1>
          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-700 sm:text-base">
            VeritasPath helps teams detect urgent safety risks early, route clients to
            immediate resources, and preserve a compliance trail while building attorney
            intake workflows.
          </p>

          <div className="mt-7 flex flex-wrap gap-3 text-sm">
            <Link
              className="rounded-full bg-slate-900 px-5 py-2 font-semibold text-white"
              href="/simulator"
            >
              Launch simulator
            </Link>
            <a
              className="rounded-full border border-slate-300 bg-white px-5 py-2 font-semibold text-slate-700"
              href="/api/env/contract"
              rel="noreferrer"
              target="_blank"
            >
              Env contract endpoint
            </a>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => (
            <article
              className="vp-glass rounded-2xl border border-white/70 p-5"
              key={pillar.title}
            >
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600">
                {pillar.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {pillar.detail}
              </p>
            </article>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <article className="vp-glass rounded-3xl border border-white/70 p-6 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
              What works now
            </p>
            <ul className="mt-4 grid gap-3 text-sm text-slate-700">
              <li>Guided simulator intake with escalation-safe framing</li>
              <li>Local red-flag heuristics focused on immediate risk indicators</li>
              <li>Provider abstraction hooks for xAI and Gemini classifier checks</li>
              <li>Compliance endpoint for NDJSON event append under `logs/`</li>
            </ul>
          </article>

          <article className="vp-glass rounded-3xl border border-white/70 p-6 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
              Runtime contract
            </p>
            <p className="mt-3 text-sm text-slate-700">
              Required keys: <span className="font-semibold">XAI_API_KEY</span>,{" "}
              <span className="font-semibold">GEMINI_API_KEY</span>
            </p>
            <p className="mt-2 text-sm text-slate-700">Missing keys: {missingKeys}</p>
            <p className="mt-2 text-sm text-slate-700">
              Provider-ready: {env.ready ? "Yes (dual mode possible)" : "No (local mode still active)"}
            </p>
          </article>
        </section>

        <footer className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          If someone is in immediate danger, call 911 first. VeritasPath assists with
          workflow triage and is not emergency legal or medical advice.
        </footer>
      </div>
    </main>
  );
}
