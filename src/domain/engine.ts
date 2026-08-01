import {
  integrationContractHash,
  providerContract,
  sourceRecord,
} from "@/domain/fixtures";
import {
  adapterAuthorityIssues,
  detectorEnabled,
  findRestrictedPaths,
  sourceAuthorityIssues,
} from "@/domain/policies";
import {
  ExecutionReportSchema,
  type Decision,
  type ExecutionReport,
  type Fixture,
} from "@/domain/schemas";
import { buildReceiptChain, type ReceiptEvent } from "@/evidence/receipt-chain";

export interface ExecutionContext {
  originalOperation?: {
    operationKey: string;
    terminalReceiptHash: string;
  };
}

export interface ReconciliationEvidence {
  correlationId: string;
  providerRecordDigest: string;
  clientRecordDigest: string;
  providerEffectCount: number;
  clientEffectCount: number;
  readOnly: true;
}

function finish(
  fixture: Fixture,
  decision: Decision,
  state: ExecutionReport["state"],
  reasons: string[],
  options: {
    adapterCallCount?: number;
    acceptedClientEffects?: number;
    unresolved?: string[];
    trace?: string[];
  } = {},
): ExecutionReport {
  const correlationId = `corr-${fixture.id}-${fixture.contractVersion}`;
  const trace = options.trace ?? [];
  const events: ReceiptEvent[] = [
    {
      actor: fixture.actorRole,
      action: "fixture.loaded",
      subjectId: fixture.id,
      payload: {
        fixtureId: fixture.id,
        synthetic: true,
        contractVersion: fixture.contractVersion,
      },
      timestamp: fixture.occurredAt,
    },
    {
      actor: fixture.actorRole,
      action: `decision.${decision.toLowerCase()}`,
      subjectId: fixture.operationKey,
      payload: {
        decision,
        state,
        reasons,
        adapterCallCount: options.adapterCallCount ?? 0,
        acceptedClientEffects: options.acceptedClientEffects ?? 0,
      },
      timestamp: fixture.occurredAt,
    },
  ];

  return ExecutionReportSchema.parse({
    fixtureId: fixture.id,
    fixtureLabel: fixture.label,
    synthetic: true,
    decision,
    state,
    reasons,
    unresolved: options.unresolved ?? [],
    adapterCallCount: options.adapterCallCount ?? 0,
    modelCallCount: 0,
    acceptedClientEffects: options.acceptedClientEffects ?? 0,
    contractHash: integrationContractHash,
    correlationId,
    trace,
    receipts: buildReceiptChain(events),
  });
}

export function executeFixture(
  fixture: Fixture,
  context: ExecutionContext = {},
): ExecutionReport {
  const source =
    fixture.sourceId === sourceRecord.id ? sourceRecord : undefined;
  const sourceIssues = sourceAuthorityIssues(source);
  if (sourceIssues.length > 0) {
    return finish(
      fixture,
      "BLOCKED_SOURCE_AUTHORITY",
      "blocked",
      sourceIssues,
      {
        trace: ["source-authority:blocked", "adapter:not-instantiated"],
      },
    );
  }

  const restrictedPaths = detectorEnabled("restricted-field")
    ? findRestrictedPaths(fixture.payload)
    : [];
  if (restrictedPaths.length > 0) {
    return finish(
      fixture,
      "BLOCKED_RESTRICTED_FIELD",
      "blocked",
      restrictedPaths.map(
        (path) => `Restricted field blocked at ${path}; value not retained.`,
      ),
      {
        trace: [
          "source-authority:pass",
          "restricted-field:blocked",
          "adapter:not-instantiated",
        ],
      },
    );
  }

  const authorityIssues = adapterAuthorityIssues(
    fixture,
    providerContract.capabilities,
  );
  if (authorityIssues.length > 0) {
    return finish(
      fixture,
      "BLOCKED_ADAPTER_AUTHORITY",
      "blocked",
      authorityIssues,
      {
        trace: [
          "source-authority:pass",
          "restricted-field:pass",
          "adapter-authority:blocked",
        ],
      },
    );
  }

  if (fixture.transport === "duplicate" && detectorEnabled("idempotency")) {
    if (context.originalOperation?.operationKey !== fixture.operationKey) {
      return finish(
        fixture,
        "BLOCKED_DUPLICATE_WITHOUT_ORIGINAL",
        "blocked",
        [
          "Duplicate delivery has no accepted original operation in this session.",
        ],
        {
          trace: [
            "signature:verified-fixture",
            "original-operation:not-found",
            "adapter:not-called",
          ],
        },
      );
    }

    return finish(
      fixture,
      "DUPLICATE_NO_EFFECT",
      "confirmed",
      [
        `Repeated event linked to accepted receipt ${context.originalOperation.terminalReceiptHash}; no new client effect created.`,
      ],
      {
        acceptedClientEffects: 1,
        trace: [
          "signature:verified-fixture",
          "event:duplicate",
          "adapter:not-called",
        ],
      },
    );
  }

  if (
    fixture.transport === "timeout" &&
    detectorEnabled("indeterminate-state")
  ) {
    return finish(
      fixture,
      "INDETERMINATE",
      "indeterminate",
      [
        "Synthetic provider may have committed before timeout; automatic retry is prohibited.",
      ],
      {
        adapterCallCount: 1,
        unresolved: [
          "Provider and client state require read-only reconciliation.",
        ],
        trace: [
          "adapter:called-once",
          "transport:timeout",
          "reconciliation:open",
        ],
      },
    );
  }

  return finish(
    fixture,
    "SANDBOX_ACCEPTED",
    "confirmed",
    [
      "Synthetic sandbox operation accepted against the exact approved contract hash.",
    ],
    {
      adapterCallCount: 1,
      acceptedClientEffects: 1,
      trace: [
        "source-authority:pass",
        "policy:pass",
        "adapter:called-once",
        "state:confirmed",
      ],
    },
  );
}

export function reconcileFixture(
  fixture: Fixture,
  evidence?: ReconciliationEvidence,
): ExecutionReport {
  const initial = executeFixture(fixture);
  if (initial.decision !== "INDETERMINATE") return initial;

  if (
    !evidence ||
    evidence.readOnly !== true ||
    evidence.correlationId !== initial.correlationId
  ) {
    return finish(
      fixture,
      "BLOCKED_NO_OPEN_RECONCILIATION",
      "blocked",
      ["No evidence-bound indeterminate case is open for this session."],
      {
        unresolved: [
          "Run the timeout fixture before read-only reconciliation.",
        ],
        trace: ["reconciliation:blocked-no-open-case"],
      },
    );
  }

  if (evidence.providerEffectCount !== 1 || evidence.clientEffectCount !== 1) {
    return finish(
      fixture,
      "INDETERMINATE",
      "indeterminate",
      ["Provider and client evidence do not agree on exactly one effect."],
      {
        unresolved: ["Reconciliation evidence mismatch remains open."],
        trace: [...initial.trace, "reconciliation:evidence-mismatch"],
      },
    );
  }

  return finish(
    fixture,
    "RECONCILED_CONFIRMED",
    "reconciled",
    [
      "Read-only synthetic provider and client records agree on one accepted effect.",
    ],
    {
      adapterCallCount: 1,
      acceptedClientEffects: 1,
      trace: [
        ...initial.trace,
        "provider-read:confirmed",
        "client-ledger:confirmed",
        `provider-record:${evidence.providerRecordDigest}`,
        `client-record:${evidence.clientRecordDigest}`,
        "reconciliation:closed",
      ],
    },
  );
}
