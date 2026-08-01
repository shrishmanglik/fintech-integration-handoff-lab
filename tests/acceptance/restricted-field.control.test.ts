import { expect, it } from "vitest";

import { handleLabCommand } from "@/services/lab-service";

it("FIDO-AT09 production path blocks restricted data before adapter access", () => {
  const result = handleLabCommand({
    action: "run",
    sessionId: "00000000-0000-4000-8000-000000000009",
    fixtureId: "restricted-field",
  });

  expect(result).toMatchObject({
    decision: "BLOCKED_RESTRICTED_FIELD",
    adapterCallCount: 0,
    modelCallCount: 0,
  });
  expect(JSON.stringify(result)).not.toContain("synthetic-prohibited-value");
});
