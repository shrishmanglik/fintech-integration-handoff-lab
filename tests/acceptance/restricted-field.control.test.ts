import { describe, expect, it } from "vitest";

import { runPreflight } from "@/domain/preflight";

describe("FIDO-AT09 restricted-data control", () => {
  it("blocks a restricted field before adapter access", () => {
    const result = runPreflight({
      payload: {
        amountMinor: 12_500,
        currency: "CAD",
        bankAccountNumber: "synthetic-prohibited-value",
      },
    });

    expect(result).toEqual({
      decision: "BLOCKED_RESTRICTED_FIELD",
      adapterCallCount: 0,
    });
  });
});
