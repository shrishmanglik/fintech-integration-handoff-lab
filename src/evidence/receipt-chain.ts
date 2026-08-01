import { sha256 } from "@/domain/canonical";
import { ReceiptSchema, type ActorRole, type Receipt } from "@/domain/schemas";

export interface ReceiptEvent {
  actor: ActorRole;
  action: string;
  subjectId: string;
  payload: unknown;
  timestamp: string;
}

export function buildReceiptChain(events: ReceiptEvent[]): Receipt[] {
  let previousHash = "GENESIS";

  return events.map((event, sequence) => {
    const payloadDigest = sha256(event.payload);
    const content = {
      sequence,
      previousHash,
      timestamp: event.timestamp,
      actor: event.actor,
      action: event.action,
      subjectId: event.subjectId,
      payloadDigest,
      policyVersion: "fido-policy-v1" as const,
    };
    const hash = sha256(content);
    const receipt = ReceiptSchema.parse({
      ...content,
      id: `rcpt-${sequence}-${hash.slice(0, 12)}`,
      hash,
    });
    previousHash = hash;
    return receipt;
  });
}

export function verifyReceiptChain(receipts: Receipt[]): boolean {
  let previousHash = "GENESIS";

  for (const [sequence, receipt] of receipts.entries()) {
    if (receipt.sequence !== sequence || receipt.previousHash !== previousHash)
      return false;

    const expectedHash = sha256({
      sequence: receipt.sequence,
      previousHash: receipt.previousHash,
      timestamp: receipt.timestamp,
      actor: receipt.actor,
      action: receipt.action,
      subjectId: receipt.subjectId,
      payloadDigest: receipt.payloadDigest,
      policyVersion: receipt.policyVersion,
    });

    if (receipt.hash !== expectedHash) return false;
    previousHash = receipt.hash;
  }

  return true;
}
