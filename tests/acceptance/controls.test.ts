import { describe, expect, it } from "vitest";

import { executeFixture } from "@/domain/engine";
import { getFixture, integrationContractHash } from "@/domain/fixtures";
import { LabCommandSchema } from "@/domain/schemas";
import { verifyReceiptChain } from "@/evidence/receipt-chain";
import { handleLabCommand } from "@/services/lab-service";

const session = (suffix: string) =>
  `00000000-0000-4000-8000-${suffix.padStart(12, "0")}`;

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
    const sessionId = session("2");
    handleLabCommand({ action: "run", sessionId, fixtureId: "good-payment" });
    expect(
      handleLabCommand({
        action: "approve",
        sessionId,
        artifactHash: "0".repeat(64),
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

  it("FIDO-AT04 requires an original for duplicates and keeps timeout indeterminate", () => {
    const sessionId = session("4");
    expect(
      handleLabCommand({
        action: "run",
        sessionId,
        fixtureId: "duplicate-event",
      }),
    ).toMatchObject({ decision: "BLOCKED_DUPLICATE_WITHOUT_ORIGINAL" });
    handleLabCommand({ action: "run", sessionId, fixtureId: "good-payment" });
    expect(
      handleLabCommand({ action: "run", sessionId, fixtureId: "good-payment" }),
    ).toMatchObject({
      decision: "DUPLICATE_NO_EFFECT",
      adapterCallCount: 0,
      acceptedClientEffects: 1,
    });
    expect(
      handleLabCommand({
        action: "run",
        sessionId,
        fixtureId: "duplicate-event",
      }),
    ).toMatchObject({
      decision: "DUPLICATE_NO_EFFECT",
      acceptedClientEffects: 1,
    });
    expect(
      handleLabCommand({
        action: "run",
        sessionId,
        fixtureId: "timeout-after-commit",
      }),
    ).toMatchObject({ decision: "INDETERMINATE", acceptedClientEffects: 0 });
  });

  it("FIDO-AT05 removes caller authority to claim implementer approval", () => {
    expect(
      LabCommandSchema.safeParse({
        action: "approve",
        sessionId: session("5"),
        artifactHash: integrationContractHash,
        approverRole: "implementer",
      }).success,
    ).toBe(false);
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

  it("FIDO-AT08 derives and verifies complete non-builder handoff evidence", () => {
    const sessionId = session("8");
    expect(handleLabCommand({ action: "handoff", sessionId })).toMatchObject({
      decision: "HANDOFF_NOT_ACCEPTED",
    });
    handleLabCommand({ action: "run", sessionId, fixtureId: "good-payment" });
    handleLabCommand({
      action: "run",
      sessionId,
      fixtureId: "timeout-after-commit",
    });
    handleLabCommand({
      action: "reconcile",
      sessionId,
      fixtureId: "timeout-after-commit",
    });
    handleLabCommand({
      action: "approve",
      sessionId,
      artifactHash: integrationContractHash,
    });
    expect(handleLabCommand({ action: "handoff", sessionId })).toMatchObject({
      decision: "HANDOFF_ACCEPTED",
      bundle: { receiptChainsValid: true },
    });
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

  it("FIDO-AT10 requires an open case before read-only recovery", () => {
    const sessionId = session("10");
    expect(
      handleLabCommand({
        action: "reconcile",
        sessionId,
        fixtureId: "timeout-after-commit",
      }),
    ).toMatchObject({ decision: "BLOCKED_NO_OPEN_RECONCILIATION" });
    handleLabCommand({
      action: "run",
      sessionId,
      fixtureId: "timeout-after-commit",
    });
    expect(
      handleLabCommand({
        action: "reconcile",
        sessionId,
        fixtureId: "timeout-after-commit",
      }),
    ).toMatchObject({
      decision: "RECONCILED_CONFIRMED",
      state: "reconciled",
      acceptedClientEffects: 1,
    });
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
    expect(
      handleLabCommand({
        action: "commercial-phase",
        evidenceIds: ["local-demo-only"],
      }),
    ).toMatchObject({
      decision: "PHASE_BLOCKED_UNKNOWN_EVIDENCE",
      state: "blocked",
    });
  });
});
