"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { useMemo } from "react";

import { EvidenceRail } from "@/components/evidence-rail";
import { WorkflowStepper } from "@/components/workflow-stepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { scenarioCatalog } from "@/domain/scenario-catalog";
import { ExecutionReportSchema, type Decision } from "@/domain/schemas";
import { useLabStore } from "@/store/lab-store";

async function sendCommand(command: Record<string, unknown>): Promise<unknown> {
  const response = await fetch("/api/lab", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  const body: unknown = await response.json();
  if (!response.ok)
    throw new Error(
      "The lab rejected this command. Inspect the request contract.",
    );
  return body;
}

export function LabWorkspace() {
  const {
    sessionId,
    reports,
    approval,
    handoff,
    pending,
    error,
    addReport,
    setApproval,
    setHandoff,
    setPending,
    setError,
    reset,
  } = useLabStore();

  const completedDecisions = useMemo(
    () => reports.map((report) => report.decision) as Decision[],
    [reports],
  );
  const goodPassed = completedDecisions.includes("SANDBOX_ACCEPTED");
  const recovered = completedDecisions.includes("RECONCILED_CONFIRMED");
  const duplicatePassed = completedDecisions.includes("DUPLICATE_NO_EFFECT");
  const restrictedPassed = completedDecisions.includes(
    "BLOCKED_RESTRICTED_FIELD",
  );
  const completed =
    handoff?.decision === "HANDOFF_ACCEPTED"
      ? 5
      : approval?.decision === "APPROVED_EXACT_HASH"
        ? 4
        : reports.length > 0
          ? 3
          : 2;

  async function runFixture(
    fixtureId: string,
    action: "run" | "reconcile" = "run",
  ) {
    setPending(`${action}:${fixtureId}`);
    setError(null);
    try {
      const raw = await sendCommand({ action, sessionId, fixtureId });
      addReport(ExecutionReportSchema.parse(raw));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unknown fixture error",
      );
    } finally {
      setPending(null);
    }
  }

  async function approveContract() {
    const hash = reports.at(-1)?.contractHash;
    if (!hash) return;
    setPending("approve");
    try {
      const result = (await sendCommand({
        action: "approve",
        sessionId,
        artifactHash: hash,
      })) as {
        decision: string;
        state: string;
        reasons: string[];
        approvalDigest: string;
      };
      setApproval(result);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unknown approval error",
      );
    } finally {
      setPending(null);
    }
  }

  async function completeHandoff() {
    setPending("handoff");
    try {
      const result = (await sendCommand({
        action: "handoff",
        sessionId,
      })) as {
        decision: string;
        state: string;
        reasons: string[];
        bundleDigest: string;
        bundle: Record<string, unknown>;
      };
      setHandoff(result);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unknown handoff error",
      );
    } finally {
      setPending(null);
    }
  }

  async function resetSession() {
    setPending("reset");
    try {
      await sendCommand({ action: "reset", sessionId });
      reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unknown reset error");
    } finally {
      setPending(null);
    }
  }

  function downloadHandoffBundle() {
    if (!handoff?.bundle) return;
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(handoff.bundle, null, 2)], {
        type: "application/json",
      }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "synthetic-handoff-bundle.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6" id="main-content">
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <div className="flex flex-wrap gap-2">
            <Badge tone="info">Synthetic data only</Badge>
            <Badge tone="neutral">Provider calls: 0</Badge>
            <Badge tone="neutral">Model calls: 0</Badge>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Source-to-handoff workspace
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">
            Exercise one payment integration contract through good, prohibited,
            duplicate, indeterminate, recovery, approval, and ownership paths.
            This is an executable reference workflow—not a provider dashboard.
          </p>
        </div>
        <Button
          disabled={pending !== null}
          onClick={resetSession}
          type="button"
          variant="secondary"
        >
          <RotateCcw aria-hidden="true" className="mr-2 size-4" /> Reset session
        </Button>
      </div>

      <WorkflowStepper completed={completed} />

      {error ? (
        <div
          className="mt-6 flex items-start gap-3 rounded-xl border border-rose-400/40 bg-rose-950/40 p-4 text-sm text-rose-100"
          role="alert"
        >
          <ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.65fr)]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">
                Fixture console
              </p>
              <h2 className="text-xl font-semibold text-white">
                Prove the normal and failure paths
              </h2>
              <p className="text-sm leading-6 text-slate-400">
                Every fixture is visibly synthetic. Restricted values are
                detected by field name and never retained in receipts.
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                {scenarioCatalog.map((scenario) => {
                  const latest = [...reports]
                    .reverse()
                    .find((report) => report.fixtureId === scenario.id);
                  const isPending = pending === `run:${scenario.id}`;
                  return (
                    <article
                      className="flex min-h-52 flex-col rounded-xl border border-slate-800 bg-slate-950/55 p-4"
                      key={scenario.id}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Badge
                            tone={
                              scenario.fixtureClass === "privacy"
                                ? "danger"
                                : scenario.fixtureClass === "recovery"
                                  ? "warning"
                                  : "info"
                            }
                          >
                            {scenario.fixtureClass}
                          </Badge>
                          <h3 className="mt-3 text-base font-semibold text-white">
                            {scenario.label}
                          </h3>
                        </div>
                        {latest ? (
                          <CheckCircle2
                            aria-label="Fixture has been run"
                            className="size-5 shrink-0 text-emerald-300"
                          />
                        ) : null}
                      </div>
                      <p className="mt-2 flex-1 text-sm leading-6 text-slate-400">
                        {scenario.summary}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button
                          disabled={pending !== null}
                          onClick={() => runFixture(scenario.id)}
                          size="sm"
                          type="button"
                          variant="secondary"
                        >
                          {isPending
                            ? "Running…"
                            : latest
                              ? "Run again"
                              : "Run fixture"}
                        </Button>
                        {scenario.id === "timeout-after-commit" &&
                        latest?.decision === "INDETERMINATE" ? (
                          <Button
                            disabled={pending !== null}
                            onClick={() => runFixture(scenario.id, "reconcile")}
                            size="sm"
                            type="button"
                          >
                            Reconcile safely
                          </Button>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">
                Human authority
              </p>
              <h2 className="text-xl font-semibold text-white">
                Approve the exact artifact, then hand it off
              </h2>
            </CardHeader>
            <CardContent className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/55 p-4">
                <FileCheck2
                  aria-hidden="true"
                  className="size-6 text-cyan-200"
                />
                <h3 className="mt-3 font-semibold text-white">
                  Independent approval
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  The simulated reviewer cannot be the implementer and must
                  approve the current hash—not an earlier version.
                </p>
                <Button
                  className="mt-4 w-full"
                  disabled={!goodPassed || pending !== null}
                  onClick={approveContract}
                  type="button"
                  variant="secondary"
                >
                  {approval?.decision === "APPROVED_EXACT_HASH"
                    ? "Exact hash approved"
                    : "Approve as reviewer"}
                </Button>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/55 p-4">
                <ArrowRight
                  aria-hidden="true"
                  className="size-6 text-cyan-200"
                />
                <h3 className="mt-3 font-semibold text-white">
                  Receiving-engineer drill
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Acceptance requires a good run and a reconciled timeout. The
                  original builder is not the receiving owner.
                </p>
                <Button
                  className="mt-4 w-full"
                  disabled={
                    !goodPassed ||
                    !recovered ||
                    approval?.decision !== "APPROVED_EXACT_HASH" ||
                    pending !== null
                  }
                  onClick={completeHandoff}
                  type="button"
                >
                  {handoff?.decision === "HANDOFF_ACCEPTED"
                    ? "Ownership accepted"
                    : "Run handoff drill"}
                </Button>
                {handoff?.decision === "HANDOFF_ACCEPTED" ? (
                  <Button
                    className="mt-2 w-full"
                    onClick={downloadHandoffBundle}
                    type="button"
                    variant="secondary"
                  >
                    Download evidence bundle
                  </Button>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <div
            className="grid gap-3 sm:grid-cols-3"
            aria-label="Control completion summary"
          >
            {[
              [restrictedPassed, "Restricted field stopped"],
              [duplicatePassed, "Duplicate suppressed"],
              [recovered, "Timeout reconciled"],
            ].map(([passed, label]) => (
              <div
                className={`rounded-xl border p-4 text-sm ${passed ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100" : "border-slate-800 bg-slate-900/60 text-slate-400"}`}
                key={String(label)}
              >
                {passed ? (
                  <CheckCircle2 aria-hidden="true" className="mb-2 size-5" />
                ) : (
                  <AlertTriangle aria-hidden="true" className="mb-2 size-5" />
                )}
                {label}
              </div>
            ))}
          </div>
        </div>

        <EvidenceRail reports={reports} />
      </div>
    </main>
  );
}
