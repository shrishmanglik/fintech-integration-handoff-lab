# Data and service contracts

## Implemented domain model

| Contract           | Purpose                                                | Consequential fields                                                                     |
| ------------------ | ------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `SourceRecord`     | Bind the workflow to an authoritative public reference | authority, URL, capture time, version, digest, owner                                     |
| `ProviderContract` | Declare the only allowed synthetic adapter surface     | sandbox environment, capabilities, idempotency, webhook and error rules                  |
| `Fixture`          | Reproduce one test condition                           | source/version, actor, operation key, payload, transport outcome                         |
| `LabCommand`       | Parse the strict API use case                          | opaque session ID plus run, reconcile, approve, handoff, reset, or commercial-phase gate |
| `ExecutionReport`  | Return the decision and effect accounting              | decision, state, reasons, unresolved items, adapter/model/effect counts, trace, receipts |
| `Receipt`          | Create replayable tamper-evident evidence              | sequence, previous hash, current hash, timestamp, actor, action, subject, payload digest |

All runtime commands are strictly parsed by Zod at `POST /api/lab`; extra caller-supplied evidence and role fields fail. Unknown fixtures fail closed. The service boundary retains ephemeral in-process session evidence and returns derived values; it has no provider account, durable database, filesystem, or AI dependency.

## Deterministic state transitions

```text
draft -> blocked
draft -> confirmed
draft -> indeterminate -> reconciled
confirmed + reconciled -> exact-hash approved -> handoff accepted
```

There is no automatic transition from `indeterminate` to success and no automatic retry after a possible commit.

## Proposed persistence model

No durable persistence is implemented. If authorized later, a normalized design would likely include `workspaces`, `integration_contracts`, `scenario_runs`, `receipts`, `approvals`, and `handoffs`. Exact columns, retention, tenant semantics, authentication source, and RLS policies are `UNKNOWN` until the persistence requirement and threat model are approved. No SQL file is included because speculative schema theatre would be weaker than an explicit boundary.
