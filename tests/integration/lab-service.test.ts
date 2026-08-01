import { describe, expect, it } from "vitest";

import { integrationContractHash } from "@/domain/fixtures";
import { handleLabCommand, publicLabMetadata } from "@/services/lab-service";

describe("lab service boundary", () => {
  it("publishes an explicit zero-provider zero-model metadata boundary", () => {
    expect(publicLabMetadata).toMatchObject({
      synthetic: true,
      providerCalls: false,
      modelCalls: false,
    });
  });

  it("executes a named fixture through the service", () => {
    expect(
      handleLabCommand({ action: "run", fixtureId: "good-payment" }),
    ).toMatchObject({ decision: "SANDBOX_ACCEPTED" });
  });

  it("rejects an unknown fixture", () => {
    expect(() =>
      handleLabCommand({ action: "run", fixtureId: "missing" }),
    ).toThrow("Unknown fixture");
  });

  it("blocks stale approval", () => {
    expect(
      handleLabCommand({
        action: "approve",
        artifactHash: "v2",
        approvedHash: "v1",
        proposerRole: "implementer",
        approverRole: "reviewer",
      }),
    ).toMatchObject({ decision: "BLOCKED_STALE_APPROVAL" });
  });

  it("accepts exact-hash independent approval", () => {
    expect(
      handleLabCommand({
        action: "approve",
        artifactHash: integrationContractHash,
        approvedHash: integrationContractHash,
        proposerRole: "implementer",
        approverRole: "reviewer",
      }),
    ).toMatchObject({ decision: "APPROVED_EXACT_HASH" });
  });

  it("requires recovery evidence before handoff acceptance", () => {
    expect(
      handleLabCommand({
        action: "handoff",
        completedDecisions: ["SANDBOX_ACCEPTED"],
        operatorRole: "support_owner",
        supportOwner: "synthetic-engineer",
      }),
    ).toMatchObject({ decision: "HANDOFF_NOT_ACCEPTED" });
  });

  it("accepts a complete non-builder handoff drill", () => {
    expect(
      handleLabCommand({
        action: "handoff",
        completedDecisions: ["SANDBOX_ACCEPTED", "RECONCILED_CONFIRMED"],
        operatorRole: "support_owner",
        supportOwner: "synthetic-engineer",
      }),
    ).toMatchObject({ decision: "HANDOFF_ACCEPTED" });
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
