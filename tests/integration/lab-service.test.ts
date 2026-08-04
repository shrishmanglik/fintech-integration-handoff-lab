import { beforeEach, describe, expect, it } from "vitest";

import { integrationContractHash } from "@/domain/fixtures";
import {
  handleLabCommand,
  publicLabMetadata,
  resetLabSessionsForTest,
} from "@/services/lab-service";

const sessionId = "00000000-0000-4000-8000-000000000001";

describe("lab service boundary", () => {
  beforeEach(() => resetLabSessionsForTest());

  it("publishes an explicit zero-provider zero-model metadata boundary", () => {
    expect(publicLabMetadata).toMatchObject({
      synthetic: true,
      providerCalls: false,
      modelCalls: false,
    });
  });

  it("executes a named fixture through an evidence-bound session", () => {
    expect(
      handleLabCommand({ action: "run", sessionId, fixtureId: "good-payment" }),
    ).toMatchObject({
      decision: "SANDBOX_ACCEPTED",
    });
  });

  it("treats a same-operation replay as no effect", () => {
    expect(
      handleLabCommand({ action: "run", sessionId, fixtureId: "good-payment" }),
    ).toMatchObject({
      decision: "SANDBOX_ACCEPTED",
      adapterCallCount: 1,
      acceptedClientEffects: 1,
    });
    expect(
      handleLabCommand({ action: "run", sessionId, fixtureId: "good-payment" }),
    ).toMatchObject({
      decision: "DUPLICATE_NO_EFFECT",
      adapterCallCount: 0,
      acceptedClientEffects: 1,
    });
  });

  it("rejects an unknown fixture", () => {
    expect(() =>
      handleLabCommand({ action: "run", sessionId, fixtureId: "missing" }),
    ).toThrow("Unknown fixture");
  });

  it("blocks duplicate delivery until the original exists, then links it", () => {
    expect(
      handleLabCommand({
        action: "run",
        sessionId,
        fixtureId: "duplicate-event",
      }),
    ).toMatchObject({ decision: "BLOCKED_DUPLICATE_WITHOUT_ORIGINAL" });
    handleLabCommand({ action: "run", sessionId, fixtureId: "good-payment" });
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
  });

  it("blocks reconciliation until a timeout opens a case", () => {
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
    ).toMatchObject({ decision: "RECONCILED_CONFIRMED" });
  });

  it("requires an accepted receipt chain and exact server contract for approval", () => {
    expect(
      handleLabCommand({
        action: "approve",
        sessionId,
        artifactHash: integrationContractHash,
      }),
    ).toMatchObject({ decision: "BLOCKED_MISSING_ACCEPTANCE_EVIDENCE" });
    handleLabCommand({ action: "run", sessionId, fixtureId: "good-payment" });
    expect(
      handleLabCommand({
        action: "approve",
        sessionId,
        artifactHash: "0".repeat(64),
      }),
    ).toMatchObject({ decision: "BLOCKED_STALE_APPROVAL" });
    expect(
      handleLabCommand({
        action: "approve",
        sessionId,
        artifactHash: integrationContractHash,
      }),
    ).toMatchObject({ decision: "APPROVED_EXACT_HASH" });
  });

  it("derives handoff evidence server-side and emits a verified bundle", () => {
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
      bundle: {
        approvedArtifactHash: integrationContractHash,
        receiptChainsValid: true,
        receivingRole: "support_owner",
      },
    });
  });

  it("blocks commercial phase language without evidence", () => {
    expect(
      handleLabCommand({ action: "commercial-phase", evidenceIds: [] }),
    ).toMatchObject({
      decision: "PHASE_BLOCKED_UNKNOWN_EVIDENCE",
      receivedEvidenceCount: 0,
    });
  });
});
