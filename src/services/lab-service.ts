import { sha256 } from "@/domain/canonical";
import { executeFixture, reconcileFixture } from "@/domain/engine";
import {
  getFixture,
  integrationContractHash,
  paymentFixtures,
  providerContract,
  sourceRecord,
} from "@/domain/fixtures";
import { approvalIssues } from "@/domain/policies";
import { type Decision, type LabCommand } from "@/domain/schemas";

export const publicLabMetadata = {
  synthetic: true,
  persistence: "session-scoped browser state",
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

export function handleLabCommand(command: LabCommand): unknown {
  if (command.action === "run" || command.action === "reconcile") {
    const fixture = getFixture(command.fixtureId);
    if (!fixture) throw new Error(`Unknown fixture: ${command.fixtureId}`);
    return command.action === "run"
      ? executeFixture(fixture)
      : reconcileFixture(fixture);
  }

  if (command.action === "approve") {
    const issues = approvalIssues(command);
    const decision: Decision = issues.includes("Approval hash is stale.")
      ? "BLOCKED_STALE_APPROVAL"
      : issues.length > 0
        ? "BLOCKED_SELF_APPROVAL"
        : "APPROVED_EXACT_HASH";
    return {
      decision,
      state: issues.length > 0 ? "blocked" : "accepted",
      reasons:
        issues.length > 0
          ? issues
          : ["Independent reviewer approved the exact artifact hash."],
      approvalDigest: sha256({ ...command, decision }),
    };
  }

  if (command.action === "handoff") {
    const required = new Set<Decision>([
      "SANDBOX_ACCEPTED",
      "RECONCILED_CONFIRMED",
    ]);
    const completed = new Set(command.completedDecisions);
    const missing = [...required].filter(
      (decision) => !completed.has(decision),
    );
    const authorized =
      command.operatorRole === "support_owner" &&
      command.supportOwner.trim().length > 0;
    return {
      decision:
        missing.length === 0 && authorized
          ? "HANDOFF_ACCEPTED"
          : "HANDOFF_NOT_ACCEPTED",
      state: missing.length === 0 && authorized ? "accepted" : "blocked",
      reasons: [
        ...missing.map((decision) => `Missing drill evidence: ${decision}.`),
        ...(authorized
          ? []
          : ["A named non-builder support owner is required."]),
      ],
      bundleDigest: sha256({ ...command, missing, authorized }),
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
