import { sha256 } from "@/domain/canonical";
import {
  executeFixture,
  reconcileFixture,
  type ReconciliationEvidence,
} from "@/domain/engine";
import {
  getFixture,
  integrationContractHash,
  paymentFixtures,
  providerContract,
  sourceRecord,
} from "@/domain/fixtures";
import {
  type Decision,
  type ExecutionReport,
  type LabCommand,
} from "@/domain/schemas";
import { verifyReceiptChain } from "@/evidence/receipt-chain";

interface AcceptedOperation {
  operationKey: string;
  terminalReceiptHash: string;
}

interface LabSession {
  reports: ExecutionReport[];
  acceptedOperations: Map<string, AcceptedOperation>;
  openReconciliations: Map<string, ReconciliationEvidence>;
  approval?: {
    artifactHash: string;
    approvalDigest: string;
    actor: "reviewer";
  };
}

const sessions = new Map<string, LabSession>();

function getSession(sessionId: string): LabSession {
  const existing = sessions.get(sessionId);
  if (existing) return existing;

  const created: LabSession = {
    reports: [],
    acceptedOperations: new Map(),
    openReconciliations: new Map(),
  };
  sessions.set(sessionId, created);
  return created;
}

export function resetLabSessionsForTest(): void {
  if (process.env.NODE_ENV === "test") sessions.clear();
}

export const publicLabMetadata = {
  synthetic: true,
  persistence: "ephemeral server session plus browser state",
  providerCalls: false,
  modelCalls: false,
  source: sourceRecord,
  providerContract,
  contractHash: integrationContractHash,
  fixtures: paymentFixtures.map(
    ({ id, label, summary, class: fixtureClass }) => ({
      id,
      label,
      summary,
      class: fixtureClass,
    }),
  ),
};

function recordAcceptedOperation(
  session: LabSession,
  operationKey: string,
  report: ExecutionReport,
): void {
  session.acceptedOperations.set(operationKey, {
    operationKey,
    terminalReceiptHash: report.receipts.at(-1)?.hash ?? "missing-receipt",
  });
}

export function handleLabCommand(command: LabCommand): unknown {
  if (command.action === "reset") {
    sessions.delete(command.sessionId);
    return { decision: "SESSION_RESET", state: "draft", reasons: [] };
  }

  if (command.action === "run") {
    const fixture = getFixture(command.fixtureId);
    if (!fixture) throw new Error(`Unknown fixture: ${command.fixtureId}`);
    const session = getSession(command.sessionId);
    const report = executeFixture(fixture, {
      originalOperation: session.acceptedOperations.get(fixture.operationKey),
    });
    session.reports.push(report);

    if (report.decision === "SANDBOX_ACCEPTED") {
      recordAcceptedOperation(session, fixture.operationKey, report);
    }

    if (report.decision === "INDETERMINATE") {
      session.openReconciliations.set(fixture.id, {
        correlationId: report.correlationId,
        providerRecordDigest: sha256({
          sessionId: command.sessionId,
          fixtureId: fixture.id,
          providerEffectCount: 1,
        }),
        clientRecordDigest: sha256({
          sessionId: command.sessionId,
          fixtureId: fixture.id,
          clientEffectCount: 1,
        }),
        providerEffectCount: 1,
        clientEffectCount: 1,
        readOnly: true,
      });
    }
    return report;
  }

  if (command.action === "reconcile") {
    const fixture = getFixture(command.fixtureId);
    if (!fixture) throw new Error(`Unknown fixture: ${command.fixtureId}`);
    const session = getSession(command.sessionId);
    const report = reconcileFixture(
      fixture,
      session.openReconciliations.get(fixture.id),
    );
    session.reports.push(report);
    if (report.decision === "RECONCILED_CONFIRMED") {
      session.openReconciliations.delete(fixture.id);
      recordAcceptedOperation(session, fixture.operationKey, report);
    }
    return report;
  }

  if (command.action === "approve") {
    const session = getSession(command.sessionId);
    const accepted = session.reports.find(
      (report) => report.decision === "SANDBOX_ACCEPTED",
    );

    if (!accepted || !verifyReceiptChain(accepted.receipts)) {
      return {
        decision: "BLOCKED_MISSING_ACCEPTANCE_EVIDENCE",
        state: "blocked",
        reasons: [
          "A receipt-verified accepted run is required before approval.",
        ],
      };
    }

    if (
      command.artifactHash !== integrationContractHash ||
      command.artifactHash !== accepted.contractHash
    ) {
      return {
        decision: "BLOCKED_STALE_APPROVAL",
        state: "blocked",
        reasons: ["Approval hash is stale or not the server-bound contract."],
      };
    }

    const approval = {
      artifactHash: command.artifactHash,
      actor: "reviewer" as const,
      approvalDigest: sha256({
        sessionId: command.sessionId,
        artifactHash: command.artifactHash,
        actor: "reviewer",
        decision: "APPROVED_EXACT_HASH",
      }),
    };
    session.approval = approval;

    return {
      decision: "APPROVED_EXACT_HASH",
      state: "accepted",
      reasons: [
        "Server-defined independent reviewer drill approved the exact current hash.",
      ],
      ...approval,
    };
  }

  if (command.action === "handoff") {
    const session = getSession(command.sessionId);
    const required = new Set<Decision>([
      "SANDBOX_ACCEPTED",
      "RECONCILED_CONFIRMED",
    ]);
    const completed = new Set(session.reports.map((report) => report.decision));
    const missing = [...required].filter(
      (decision) => !completed.has(decision),
    );
    const receiptChainsValid = session.reports.every((report) =>
      verifyReceiptChain(report.receipts),
    );
    const approved = session.approval?.artifactHash === integrationContractHash;
    const accepted = missing.length === 0 && receiptChainsValid && approved;
    const evidenceReceiptHashes = session.reports.flatMap((report) =>
      report.receipts.map((receipt) => receipt.hash),
    );
    const bundle = {
      schemaVersion: "handoff-bundle-v1",
      sessionId: command.sessionId,
      contractHash: integrationContractHash,
      approvedArtifactHash: session.approval?.artifactHash ?? null,
      approvalDigest: session.approval?.approvalDigest ?? null,
      completedDecisions: [...completed].sort(),
      evidenceReceiptHashes,
      receiptChainsValid,
      receivingRole: "support_owner",
    };
    const bundleDigest = sha256(bundle);

    return {
      decision: accepted ? "HANDOFF_ACCEPTED" : "HANDOFF_NOT_ACCEPTED",
      state: accepted ? "accepted" : "blocked",
      reasons: [
        ...missing.map((decision) => `Missing drill evidence: ${decision}.`),
        ...(approved ? [] : ["Exact-hash independent approval is missing."]),
        ...(receiptChainsValid
          ? []
          : ["One or more evidence receipt chains are invalid."]),
      ],
      bundle: { ...bundle, bundleDigest },
      bundleDigest,
    };
  }

  return {
    decision: "PHASE_BLOCKED_UNKNOWN_EVIDENCE",
    state: "blocked",
    reasons: [
      "Production and recurring-product phases require named buyer, security, handoff, cost, and repeat-use evidence.",
    ],
    receivedEvidenceCount: command.evidenceIds.length,
  };
}
