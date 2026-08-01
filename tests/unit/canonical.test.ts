import { describe, expect, it } from "vitest";

import { canonicalJson, sha256 } from "@/domain/canonical";
import {
  buildReceiptChain,
  verifyReceiptChain,
} from "@/evidence/receipt-chain";

describe("canonical evidence", () => {
  it("sorts object keys recursively", () => {
    expect(canonicalJson({ z: 1, nested: { b: 2, a: 1 }, a: 3 })).toBe(
      '{"a":3,"nested":{"a":1,"b":2},"z":1}',
    );
  });

  it("preserves array order", () => {
    expect(canonicalJson({ events: ["second", "first"] })).toBe(
      '{"events":["second","first"]}',
    );
  });

  it("produces stable and content-sensitive digests", () => {
    expect(sha256({ b: 2, a: 1 })).toBe(sha256({ a: 1, b: 2 }));
    expect(sha256({ a: 2 })).not.toBe(sha256({ a: 1 }));
  });

  it("verifies an intact receipt chain and rejects tampering", () => {
    const receipts = buildReceiptChain([
      {
        actor: "implementer",
        action: "run",
        subjectId: "one",
        payload: { safe: true },
        timestamp: "2026-08-01T12:00:00.000Z",
      },
      {
        actor: "reviewer",
        action: "review",
        subjectId: "one",
        payload: { accepted: true },
        timestamp: "2026-08-01T12:00:01.000Z",
      },
    ]);
    expect(verifyReceiptChain(receipts)).toBe(true);
    expect(
      verifyReceiptChain([{ ...receipts[0], action: "tampered" }, receipts[1]]),
    ).toBe(false);
  });
});
