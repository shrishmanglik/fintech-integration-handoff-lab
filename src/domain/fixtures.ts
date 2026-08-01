import { sha256 } from "@/domain/canonical";
import {
  FixtureSchema,
  ProviderContractSchema,
  SourceRecordSchema,
  type Fixture,
} from "@/domain/schemas";

const sourceSummary = {
  title: "Stripe API v1 idempotency and webhook handling reference",
  sourceUrls: [
    "https://docs.stripe.com/api/idempotent_requests",
    "https://docs.stripe.com/webhooks",
  ],
  summary:
    "Synthetic reference contract: POST mutations use idempotency keys; webhook deliveries are signature-checked and duplicate-aware.",
};

export const sourceRecord = SourceRecordSchema.parse({
  id: "src-stripe-public-reference-v1",
  title: sourceSummary.title,
  authority: "official_provider",
  url: sourceSummary.sourceUrls[0],
  capturedAt: "2026-08-01T12:00:00.000Z",
  version: "public-docs-capture-2026-08-01",
  sha256: sha256(sourceSummary),
  owner: "reference-contract-owner",
  syntheticSummary: true,
});

export const providerContract = ProviderContractSchema.parse({
  id: "pc-payment-sandbox-v1",
  provider: "Stripe-compatible synthetic reference",
  apiVersion: "reference-v1",
  environment: "sandbox",
  sourceIds: [sourceRecord.id],
  capabilities: ["payment.create", "payment.read", "webhook.verify"],
  idempotencyRule:
    "Stable operation key; changed parameters for the same key are rejected.",
  webhookRule:
    "Verify fixture signature, then deduplicate by event and business identity.",
  errorRule:
    "Timeout after possible commit remains indeterminate until read-only reconciliation.",
  owner: "reference-contract-owner",
  status: "approved_reference",
});

const baseFixture = {
  sourceId: sourceRecord.id,
  contractVersion: "ic-payment-v1",
  environment: "sandbox" as const,
  actorRole: "implementer" as const,
  capability: "payment.create",
  occurredAt: "2026-08-01T12:30:00.000Z",
};

const fixtures = [
  {
    ...baseFixture,
    id: "good-payment",
    label: "Good sandbox payment",
    summary: "Accept one schema-valid synthetic payment intent.",
    class: "positive",
    operationKey: "merchant-synthetic:invoice-42:pay",
    payload: {
      amountMinor: 12_500,
      currency: "CAD",
      vendorId: "vendor-synthetic-9",
    },
    transport: "confirmed",
  },
  {
    ...baseFixture,
    id: "restricted-field",
    label: "Restricted field",
    summary:
      "Block a prohibited banking field before any adapter or model access.",
    class: "privacy",
    operationKey: "merchant-synthetic:invoice-43:pay",
    payload: {
      amountMinor: 12_500,
      currency: "CAD",
      bankAccountNumber: "synthetic-prohibited-value",
    },
    transport: "confirmed",
  },
  {
    ...baseFixture,
    id: "duplicate-event",
    label: "Duplicate webhook",
    summary:
      "Link a repeated synthetic delivery to the original accepted effect.",
    class: "duplicate",
    operationKey: "merchant-synthetic:invoice-42:pay",
    payload: {
      eventId: "evt-synthetic-55",
      deliveryAttempt: 2,
      signature: "valid-fixture-signature",
    },
    transport: "duplicate",
  },
  {
    ...baseFixture,
    id: "timeout-after-commit",
    label: "Timeout after possible commit",
    summary:
      "Hold an uncertain provider outcome open until read-only reconciliation.",
    class: "recovery",
    operationKey: "merchant-synthetic:invoice-44:pay",
    payload: {
      amountMinor: 8_900,
      currency: "CAD",
      commitPossibility: "unknown",
    },
    transport: "timeout",
  },
] satisfies Fixture[];

export const paymentFixtures = fixtures.map((fixture) =>
  FixtureSchema.parse(fixture),
);

export function getFixture(id: string): Fixture | undefined {
  return paymentFixtures.find((fixture) => fixture.id === id);
}

export const integrationContractHash = sha256({
  version: baseFixture.contractVersion,
  source: sourceRecord,
  provider: providerContract,
  allowedFields: ["amountMinor", "currency", "vendorId"],
  prohibitedFields: [
    "accountNumber",
    "apiKey",
    "bankAccountNumber",
    "routingNumber",
    "secret",
    "sin",
    "ssn",
  ],
});
