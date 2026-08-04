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

  it("blocks a duplicate without an original and suppresses it when bound", () => {
    expect(executeFixture(getFixture("duplicate-event")!)).toMatchObject({
      decision: "BLOCKED_DUPLICATE_WITHOUT_ORIGINAL",
      adapterCallCount: 0,
      acceptedClientEffects: 0,
    });
    const result = executeFixture(getFixture("duplicate-event")!, {
      originalOperation: {
        operationKey: getFixture("duplicate-event")!.operationKey,
        terminalReceiptHash: "a".repeat(64),
      },
    });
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

  it("requires an open case and matching read-only evidence to reconcile", () => {
    expect(reconcileFixture(getFixture("timeout-after-commit")!)).toMatchObject(
      {
        decision: "BLOCKED_NO_OPEN_RECONCILIATION",
      },
    );
    const initial = executeFixture(getFixture("timeout-after-commit")!);
    const result = reconcileFixture(getFixture("timeout-after-commit")!, {
      correlationId: initial.correlationId,
      providerRecordDigest: "b".repeat(64),
      clientRecordDigest: "c".repeat(64),
      providerEffectCount: 1,
      clientEffectCount: 1,
      readOnly: true,
    });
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
