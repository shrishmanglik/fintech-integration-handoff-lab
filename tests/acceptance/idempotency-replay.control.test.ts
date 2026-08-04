import { expect, it } from "vitest";

import { handleLabCommand } from "@/services/lab-service";

it("FIDO-AT04 production path rejects a same-operation replay", () => {
  const sessionId = "00000000-0000-4000-8000-000000000104";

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
