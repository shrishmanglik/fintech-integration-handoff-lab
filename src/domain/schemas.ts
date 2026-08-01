import { z } from "zod";

export const ActorRoleSchema = z.enum([
  "engagement_lead",
  "implementer",
  "reviewer",
  "client_approver",
  "support_owner",
]);

export const DecisionSchema = z.enum([
  "SANDBOX_ACCEPTED",
  "BLOCKED_SOURCE_AUTHORITY",
  "BLOCKED_RESTRICTED_FIELD",
  "BLOCKED_ADAPTER_AUTHORITY",
  "BLOCKED_DUPLICATE_WITHOUT_ORIGINAL",
  "BLOCKED_NO_OPEN_RECONCILIATION",
  "DUPLICATE_NO_EFFECT",
  "INDETERMINATE",
  "RECONCILED_CONFIRMED",
  "BLOCKED_STALE_APPROVAL",
  "BLOCKED_SELF_APPROVAL",
  "BLOCKED_MISSING_ACCEPTANCE_EVIDENCE",
  "APPROVED_EXACT_HASH",
  "HANDOFF_ACCEPTED",
  "HANDOFF_NOT_ACCEPTED",
  "BUNDLE_VERIFIED",
  "BUNDLE_TAMPERED",
  "PHASE_BLOCKED_UNKNOWN_EVIDENCE",
]);

export const RunStateSchema = z.enum([
  "draft",
  "blocked",
  "confirmed",
  "indeterminate",
  "reconciled",
  "accepted",
]);

export const SourceRecordSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  authority: z.enum([
    "official_provider",
    "client_authorized",
    "reference_fixture",
  ]),
  url: z.string().url(),
  capturedAt: z.string().datetime(),
  version: z.string().min(1),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  owner: z.string().min(1),
  syntheticSummary: z.boolean(),
});

export const ProviderContractSchema = z.object({
  id: z.string().min(1),
  provider: z.string().min(1),
  apiVersion: z.string().min(1),
  environment: z.literal("sandbox"),
  sourceIds: z.array(z.string()).min(1),
  capabilities: z.array(z.string()).min(1),
  idempotencyRule: z.string().min(1),
  webhookRule: z.string().min(1),
  errorRule: z.string().min(1),
  owner: z.string().min(1),
  status: z.literal("approved_reference"),
});

export const FixtureSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  summary: z.string().min(1),
  class: z.enum(["positive", "privacy", "duplicate", "recovery"]),
  sourceId: z.string().min(1),
  contractVersion: z.string().min(1),
  environment: z.enum(["sandbox", "production"]),
  actorRole: ActorRoleSchema,
  operationKey: z.string().min(1),
  capability: z.string().min(1),
  payload: z.record(z.string(), z.unknown()),
  transport: z.enum(["confirmed", "timeout", "duplicate"]),
  occurredAt: z.string().datetime(),
});

export const ReceiptSchema = z.object({
  id: z.string().min(1),
  sequence: z.number().int().nonnegative(),
  previousHash: z.string(),
  hash: z.string().regex(/^[a-f0-9]{64}$/),
  timestamp: z.string().datetime(),
  actor: ActorRoleSchema,
  action: z.string().min(1),
  subjectId: z.string().min(1),
  payloadDigest: z.string().regex(/^[a-f0-9]{64}$/),
  policyVersion: z.literal("fido-policy-v1"),
});

export const ExecutionReportSchema = z.object({
  fixtureId: z.string(),
  fixtureLabel: z.string(),
  synthetic: z.literal(true),
  decision: DecisionSchema,
  state: RunStateSchema,
  reasons: z.array(z.string()),
  unresolved: z.array(z.string()),
  adapterCallCount: z.number().int().nonnegative(),
  modelCallCount: z.literal(0),
  acceptedClientEffects: z.number().int().nonnegative(),
  contractHash: z.string().regex(/^[a-f0-9]{64}$/),
  correlationId: z.string().min(1),
  trace: z.array(z.string()),
  receipts: z.array(ReceiptSchema),
});

const SessionIdSchema = z.uuid();
const Sha256Schema = z.string().regex(/^[a-f0-9]{64}$/);

export const LabCommandSchema = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("run"),
      sessionId: SessionIdSchema,
      fixtureId: z.string(),
    })
    .strict(),
  z
    .object({
      action: z.literal("reconcile"),
      sessionId: SessionIdSchema,
      fixtureId: z.string(),
    })
    .strict(),
  z
    .object({
      action: z.literal("approve"),
      sessionId: SessionIdSchema,
      artifactHash: Sha256Schema,
    })
    .strict(),
  z
    .object({ action: z.literal("handoff"), sessionId: SessionIdSchema })
    .strict(),
  z.object({ action: z.literal("reset"), sessionId: SessionIdSchema }).strict(),
  z
    .object({
      action: z.literal("commercial-phase"),
      evidenceIds: z.array(z.string()),
    })
    .strict(),
]);

export type ActorRole = z.infer<typeof ActorRoleSchema>;
export type Decision = z.infer<typeof DecisionSchema>;
export type ExecutionReport = z.infer<typeof ExecutionReportSchema>;
export type Fixture = z.infer<typeof FixtureSchema>;
export type LabCommand = z.infer<typeof LabCommandSchema>;
export type ProviderContract = z.infer<typeof ProviderContractSchema>;
export type Receipt = z.infer<typeof ReceiptSchema>;
export type SourceRecord = z.infer<typeof SourceRecordSchema>;
