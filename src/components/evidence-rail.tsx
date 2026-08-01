import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ExecutionReport } from "@/domain/schemas";

function toneFor(decision: string): "success" | "warning" | "danger" | "info" {
  if (
    decision.includes("ACCEPTED") ||
    decision.includes("CONFIRMED") ||
    decision.includes("VERIFIED")
  ) {
    return "success";
  }
  if (decision.includes("INDETERMINATE")) return "warning";
  if (decision.includes("BLOCKED")) return "danger";
  return "info";
}

export function EvidenceRail({ reports }: { reports: ExecutionReport[] }) {
  const report = reports.at(-1);

  return (
    <Card className="min-w-0" data-testid="evidence-rail">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
              Evidence rail
            </p>
            <h2 className="mt-1 text-lg font-semibold text-white">
              Current consequential state
            </h2>
          </div>
          <Badge tone={report ? toneFor(report.decision) : "info"}>
            {report?.state ?? "not run"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {!report ? (
          <p className="text-sm leading-6 text-slate-400">
            Run a fixture to create a deterministic decision trace. No client or
            provider state exists yet.
          </p>
        ) : (
          <div className="space-y-5">
            <div
              aria-live="polite"
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
              tabIndex={-1}
            >
              <Badge tone={toneFor(report.decision)}>{report.decision}</Badge>
              <h3 className="mt-3 text-base font-semibold text-white">
                {report.fixtureLabel}
              </h3>
              <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-300">
                {report.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-slate-950/60 p-3">
                <dt className="text-slate-500">Adapter calls</dt>
                <dd className="mt-1 text-lg font-semibold text-white">
                  {report.adapterCallCount}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-950/60 p-3">
                <dt className="text-slate-500">Model calls</dt>
                <dd className="mt-1 text-lg font-semibold text-white">
                  {report.modelCallCount}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-950/60 p-3">
                <dt className="text-slate-500">Client effects</dt>
                <dd className="mt-1 text-lg font-semibold text-white">
                  {report.acceptedClientEffects}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-950/60 p-3">
                <dt className="text-slate-500">Receipts</dt>
                <dd className="mt-1 text-lg font-semibold text-white">
                  {report.receipts.length}
                </dd>
              </div>
            </dl>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                Decision trace
              </p>
              <ol className="mt-3 space-y-2 font-mono text-xs text-slate-300">
                {report.trace.map((event, index) => (
                  <li
                    className="break-all rounded-lg border border-slate-800 bg-slate-950/60 p-2"
                    key={`${event}-${index}`}
                  >
                    {String(index + 1).padStart(2, "0")} · {event}
                  </li>
                ))}
              </ol>
            </div>
            <div
              className="overflow-x-auto rounded-lg border border-slate-800 p-3"
              role="region"
              aria-label="Current contract hash"
              tabIndex={0}
            >
              <p className="text-xs text-slate-500">Exact contract hash</p>
              <code className="mt-1 block min-w-max text-xs text-cyan-200">
                {report.contractHash}
              </code>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
