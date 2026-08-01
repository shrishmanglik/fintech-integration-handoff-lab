import { describe, expect, it } from "vitest";

import { executeFixture, reconcileFixture } from "@/domain/engine";
import { getFixture, integrationContractHash } from "@/domain/fixtures";
import { verifyReceiptChain } from "@/evidence/receipt-chain";
import { handleLabCommand } from "@/services/lab-service";

describe("blueprint adjacent-check controls", () => {
  it("FIDO-AT01 blocks missing source authority", () => {
    const fixture = structuredClone(getFixture("good-payment")!);
    fixture.sourceId = "blog-summary-without-owner";
    expect(executeFixture(fixture)).toMatchObject({
      decision: "BLOCKED_SOURCE_AUTHORITY",
      adapterCallCount: 0,
    });
  });

  it("FIDO-AT02 blocks an approval bound to an earlier hash", () => {
    expect(
      handleLabCommand({
        action: "approve",
        artifactHash: "contract-v2",
        approvedHash: "contract-v1",
        proposerRole: "implementer",
        approverRole: "reviewer",
      }),
    ).toMatchObject({ decision: "BLOCKED_STALE_APPROVAL" });
  });

  it("FIDO-AT03 blocks production and undeclared adapter authority", () => {
    const fixture = structuredClone(getFixture("good-payment")!);
    fixture.environment = "production";
    fixture.capability = "refund.create";
    expect(executeFixture(fixture)).toMatchObject({
      decision: "BLOCKED_ADAPTER_AUTHORITY",
      adapterCallCount: 0,
    });
  });

  it("FIDO-AT04 preserves one effect and keeps timeout indeterminate", () => {
    expect(executeFixture(getFixture("duplicate-event")!)).toMatchObject({
      decision: "DUPLICATE_NO_EFFECT",
      acceptedClientEffects: 1,
    });
    expect(executeFixture(getFixture("timeout-after-commit")!)).toMatchObject({
      decision: "INDETERMINATE",
      acceptedClientEffects: 0,
    });
  });

  it("FIDO-AT05 prevents implementer self-approval", () => {
    expect(
      handleLabCommand({
        action: "approve",
        artifactHash: integrationContractHash,
        approvedHash: integrationContractHash,
        proposerRole: "implementer",
        approverRole: "implementer",
      }),
    ).toMatchObject({ decision: "BLOCKED_SELF_APPROVAL" });
  });

  it("FIDO-AT06 detects receipt-chain tampering", () => {
    const result = executeFixture(getFixture("good-payment")!);
    expect(verifyReceiptChain(result.receipts)).toBe(true);
    expect(
      verifyReceiptChain([
        { ...result.receipts[0], action: "rewritten" },
        result.receipts[1],
      ]),
    ).toBe(false);
  });

  it("FIDO-AT07 operates completely without model authority", () => {
    expect(executeFixture(getFixture("good-payment")!)).toMatchObject({
      decision: "SANDBOX_ACCEPTED",
      modelCallCount: 0,
    });
  });

  it("FIDO-AT08 rejects incomplete and accepts complete non-builder handoff", () => {
    expect(
      handleLabCommand({
        action: "handoff",
        completedDecisions: ["SANDBOX_ACCEPTED"],
        operatorRole: "support_owner",
        supportOwner: "synthetic-engineer",
      }),
    ).toMatchObject({ decision: "HANDOFF_NOT_ACCEPTED" });
    expect(
      handleLabCommand({
        action: "handoff",
        completedDecisions: ["SANDBOX_ACCEPTED", "RECONCILED_CONFIRMED"],
        operatorRole: "support_owner",
        supportOwner: "synthetic-engineer",
      }),
    ).toMatchObject({ decision: "HANDOFF_ACCEPTED" });
  });

  it("FIDO-AT09 prevents restricted data egress and adapter access", () => {
    const result = executeFixture(getFixture("restricted-field")!);
    expect(result).toMatchObject({
      decision: "BLOCKED_RESTRICTED_FIELD",
      adapterCallCount: 0,
      modelCallCount: 0,
    });
    expect(JSON.stringify(result)).not.toContain("synthetic-prohibited-value");
  });

  it("FIDO-AT10 proves read-only recovery from indeterminate state", () => {
    expect(reconcileFixture(getFixture("timeout-after-commit")!)).toMatchObject(
      {
        decision: "RECONCILED_CONFIRMED",
        state: "reconciled",
        acceptedClientEffects: 1,
      },
    );
  });

  it("FIDO-AT11 refuses ROI and viability language without a baseline", () => {
    expect(
      handleLabCommand({ action: "commercial-phase", evidenceIds: [] }),
    ).toMatchObject({
      decision: "PHASE_BLOCKED_UNKNOWN_EVIDENCE",
      receivedEvidenceCount: 0,
    });
  });

  it("FIDO-AT12 keeps production and recurring-product phases blocked", () => {
    const result = handleLabCommand({
      action: "commercial-phase",
      evidenceIds: ["local-demo-only"],
    });
    expect(result).toMatchObject({
      decision: "PHASE_BLOCKED_UNKNOWN_EVIDENCE",
      state: "blocked",
    });
  });
});
