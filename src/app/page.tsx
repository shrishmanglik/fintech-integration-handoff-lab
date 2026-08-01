import {
  ArrowRight,
  Braces,
  FileLock2,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const controls = [
  {
    icon: FileLock2,
    title: "Source-bound contracts",
    body: "Official source metadata, owners, versions, and hashes remain visible at every decision.",
  },
  {
    icon: ShieldCheck,
    title: "Deterministic authority",
    body: "Restricted fields, stale approvals, unsupported capabilities, and self-approval stop before effect.",
  },
  {
    icon: RotateCcw,
    title: "Recovery before retry",
    body: "Timeouts remain indeterminate until provider and client state reconcile through a read-only path.",
  },
  {
    icon: Braces,
    title: "Replayable receipts",
    body: "Canonical decisions and hash-chained receipts make the accepted handoff independently inspectable.",
  },
];

export default function HomePage() {
  return (
    <main id="main-content">
      <section className="mx-auto grid min-h-[70vh] max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="info">Independent portfolio project</Badge>
            <Badge tone="neutral">No live provider calls</Badge>
          </div>
          <h1 className="mt-6 max-w-4xl text-4xl font-semibold tracking-[-0.035em] text-white sm:text-6xl">
            Make the integration handoff as inspectable as the code.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            A production-shaped laboratory for moving one synthetic payment
            integration from source contract to accepted, recoverable,
            non-builder ownership—without credentials, customer data, or
            prototype theatre.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/workspace">
                Run the workflow{" "}
                <ArrowRight aria-hidden="true" className="ml-2 size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/proof">Inspect the evidence boundary</Link>
            </Button>
          </div>
          <p className="mt-5 text-sm text-slate-500">
            Synthetic reference data · session-scoped state · deterministic
            rules · explicit human approval
          </p>
        </div>

        <Card className="overflow-hidden border-cyan-300/20">
          <div className="border-b border-slate-800 bg-slate-950/70 px-5 py-4">
            <p className="font-mono text-xs text-cyan-200">
              integration / ic-payment-v1 / evidence
            </p>
          </div>
          <CardContent className="space-y-4 p-5">
            {[
              ["01", "Good payment", "SANDBOX_ACCEPTED", "text-emerald-200"],
              [
                "02",
                "Restricted field",
                "BLOCKED_BEFORE_ADAPTER",
                "text-rose-200",
              ],
              [
                "03",
                "Duplicate event",
                "DUPLICATE_NO_EFFECT",
                "text-emerald-200",
              ],
              ["04", "Timeout", "INDETERMINATE", "text-amber-200"],
              [
                "05",
                "Read-only reconciliation",
                "RECONCILED_CONFIRMED",
                "text-cyan-200",
              ],
            ].map(([index, label, decision, tone]) => (
              <div
                className="grid grid-cols-[2rem_1fr] gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                key={index}
              >
                <span className="font-mono text-xs text-slate-600">
                  {index}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">{label}</p>
                  <p className={`mt-1 break-all font-mono text-xs ${tone}`}>
                    {decision}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="border-y border-slate-800/80 bg-slate-950/45">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
              The deterministic spine
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
              Controls that answer the consequential question
            </h2>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {controls.map(({ icon: Icon, title, body }) => (
              <article
                className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5"
                key={title}
              >
                <Icon aria-hidden="true" className="size-6 text-cyan-200" />
                <h3 className="mt-4 font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
