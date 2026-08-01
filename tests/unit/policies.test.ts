import { describe, expect, it } from "vitest";

import { getFixture, sourceRecord } from "@/domain/fixtures";
import {
  adapterAuthorityIssues,
  approvalIssues,
  findRestrictedPaths,
  sourceAuthorityIssues,
} from "@/domain/policies";

describe("policy controls", () => {
  it("finds nested restricted paths without returning values", () => {
    const paths = findRestrictedPaths({
      safe: { routingNumber: "do-not-return" },
    });
    expect(paths).toEqual(["payload.safe.routingNumber"]);
    expect(JSON.stringify(paths)).not.toContain("do-not-return");
  });

  it("blocks a missing source", () => {
    expect(sourceAuthorityIssues(undefined)).toEqual([
      "Official provider source is missing.",
    ]);
  });

  it("accepts the source-bound public reference metadata", () => {
    expect(sourceAuthorityIssues(sourceRecord)).toEqual([]);
  });

  it("blocks production and undeclared capabilities", () => {
    const fixture = structuredClone(getFixture("good-payment")!);
    fixture.environment = "production";
    fixture.capability = "refund.create";
    expect(adapterAuthorityIssues(fixture, ["payment.create"])).toEqual([
      "Production environment is not authorized.",
      "Requested adapter capability is not approved.",
    ]);
  });

  it("blocks stale and self approvals", () => {
    expect(
      approvalIssues({
        artifactHash: "v2",
        approvedHash: "v1",
        proposerRole: "implementer",
        approverRole: "implementer",
      }),
    ).toEqual([
      "Approval hash is stale.",
      "Approval requires a non-builder reviewer.",
    ]);
  });

  it("accepts an exact-hash independent approval", () => {
    expect(
      approvalIssues({
        artifactHash: "same",
        approvedHash: "same",
        proposerRole: "implementer",
        approverRole: "reviewer",
      }),
    ).toEqual([]);
  });
});
