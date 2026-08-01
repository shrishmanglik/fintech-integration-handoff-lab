import { describe, expect, it } from "vitest";

import { executeFixture, reconcileFixture } from "@/domain/engine";
import { getFixture } from "@/domain/fixtures";
import { verifyReceiptChain } from "@/evidence/receipt-chain";

describe("deterministic payment-sandbox engine", () => {
  it("accepts the good fixture exactly once", () => {
    const result = executeFixture(getFixture("good-payment")!);
    expect(result).toMatchObject({
      decision: "SANDBOX_ACCEPTED",
      adapterCallCount: 1,
      acceptedClientEffects: 1,
      modelCallCount: 0,
    });
    expect(verifyReceiptChain(result.receipts)).toBe(true);
  });

  it("blocks a restricted field before any adapter call", () => {
    const result = executeFixture(getFixture("restricted-field")!);
    expect(result).toMatchObject({
      decision: "BLOCKED_RESTRICTED_FIELD",
      adapterCallCount: 0,
      acceptedClientEffects: 0,
    });
    expect(JSON.stringify(result)).not.toContain("synthetic-prohibited-value");
  });

  it("suppresses duplicate business effects", () => {
    const result = executeFixture(getFixture("duplicate-event")!);
    expect(result).toMatchObject({
      decision: "DUPLICATE_NO_EFFECT",
      adapterCallCount: 0,
      acceptedClientEffects: 1,
    });
  });

  it("keeps a timeout indeterminate without automatic retry", () => {
    const result = executeFixture(getFixture("timeout-after-commit")!);
    expect(result).toMatchObject({
      decision: "INDETERMINATE",
      state: "indeterminate",
      adapterCallCount: 1,
      acceptedClientEffects: 0,
    });
    expect(result.trace).toContain("reconciliation:open");
  });

  it("reconciles through the read-only evidence path", () => {
    const result = reconcileFixture(getFixture("timeout-after-commit")!);
    expect(result).toMatchObject({
      decision: "RECONCILED_CONFIRMED",
      state: "reconciled",
      acceptedClientEffects: 1,
    });
  });

  it("blocks an unbound source before adapter creation", () => {
    const fixture = structuredClone(getFixture("good-payment")!);
    fixture.sourceId = "missing-source";
    expect(executeFixture(fixture)).toMatchObject({
      decision: "BLOCKED_SOURCE_AUTHORITY",
      adapterCallCount: 0,
    });
  });

  it("blocks a production-shaped environment", () => {
    const fixture = structuredClone(getFixture("good-payment")!);
    fixture.environment = "production";
    expect(executeFixture(fixture)).toMatchObject({
      decision: "BLOCKED_ADAPTER_AUTHORITY",
      adapterCallCount: 0,
    });
  });

  it("produces byte-identical reports on repeat", () => {
    const fixture = getFixture("good-payment")!;
    expect(JSON.stringify(executeFixture(fixture))).toBe(
      JSON.stringify(executeFixture(fixture)),
    );
  });
});
