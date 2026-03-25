import type { Metadata } from "next";
import Link from "next/link";

import { SimulatorIntake } from "@/components/veritas/simulator-intake";
import { getEnvContractStatus } from "@/lib/env";

export const metadata: Metadata = {
  title: "Simulator | VeritasPath AI",
  description:
    "Guided legal-intake simulator with red-flag detection and compliance logging.",
};

export default function SimulatorPage() {
  const env = getEnvContractStatus();

  return (
    <main className="relative min-h-screen px-4 py-10 sm:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="vp-glass rounded-3xl border border-white/70 p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
            VeritasPath AI
          </p>
          <h1 className="vp-heading mt-3 text-3xl font-semibold text-slate-900 sm:text-5xl">
            Intake Simulator and Red-Flag Routing
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-700 sm:text-base">
            This tool simulates triage in a legal-intake workflow. It checks local
            emergency heuristics, optionally consults provider abstractions, and logs
            compliance events through a dedicated endpoint.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <Link
              className="rounded-full bg-slate-900 px-4 py-2 font-semibold text-white"
              href="/"
            >
              Back to homepage
            </Link>
            <a
              className="rounded-full border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700"
              href="/api/env/contract"
              rel="noreferrer"
              target="_blank"
            >
              View env contract JSON
            </a>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <article className="vp-glass rounded-2xl border border-white/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Environment readiness
            </p>
            <p className="mt-2 text-sm text-slate-700">
              {env.ready
                ? "xAI + Gemini keys detected. Dual provider mode can execute when narratives are long enough."
                : `Provider keys missing: ${env.missing.join(", ")}. Simulator still runs with local heuristics.`}
            </p>
          </article>

          <article className="vp-glass rounded-2xl border border-white/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Emergency policy
            </p>
            <p className="mt-2 text-sm text-slate-700">
              If someone is in immediate danger, call 911 first. This simulator is
              for product workflow validation and does not replace legal counsel or
              emergency professionals.
            </p>
          </article>
        </section>

        <SimulatorIntake />
      </div>
    </main>
  );
}
