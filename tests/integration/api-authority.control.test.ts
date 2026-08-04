import { describe, expect, it } from "vitest";

import { POST } from "@/app/api/lab/route";

const sessionId = "00000000-0000-4000-8000-000000000099";

async function post(body: unknown) {
  const response = await POST(
    new Request("http://localhost/api/lab", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
  return {
    status: response.status,
    body: (await response.json()) as { decision: string },
  };
}

describe("API authority controls", () => {
  it("rejects empty caller-supplied approval hashes", async () => {
    const result = await post({
      action: "approve",
      sessionId,
      artifactHash: "",
      approvedHash: "",
      proposerRole: "implementer",
      approverRole: "reviewer",
    });
    expect(result.body.decision).not.toBe("APPROVED_EXACT_HASH");
  });

  it("rejects caller-asserted handoff evidence", async () => {
    const result = await post({
      action: "handoff",
      sessionId,
      completedDecisions: ["SANDBOX_ACCEPTED", "RECONCILED_CONFIRMED"],
      operatorRole: "support_owner",
      supportOwner: "caller-asserted-owner",
    });
    expect(result.body.decision).not.toBe("HANDOFF_ACCEPTED");
  });

  it("blocks a duplicate before an original operation exists", async () => {
    const result = await post({
      action: "run",
      sessionId,
      fixtureId: "duplicate-event",
    });
    expect(result.body.decision).toBe("BLOCKED_DUPLICATE_WITHOUT_ORIGINAL");
  });

  it("blocks reconciliation before an indeterminate case exists", async () => {
    const result = await post({
      action: "reconcile",
      sessionId,
      fixtureId: "timeout-after-commit",
    });
    expect(result.body.decision).toBe("BLOCKED_NO_OPEN_RECONCILIATION");
  });
});
