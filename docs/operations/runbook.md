# Operator runbook

## Start and health check

```bash
npm ci
npm run dev
```

Open `/proof` first to confirm the evidence boundary, then `/workspace`. A healthy local run requires no environment variables. The header must show synthetic data, provider calls `0`, and model calls `0`.

## Primary acceptance journey

1. Run **Good sandbox payment**; expect `SANDBOX_ACCEPTED`, adapter `1`, client effects `1`.
2. Run **Restricted field**; expect `BLOCKED_RESTRICTED_FIELD`, adapter/model/effects `0`, and no restricted value in output.
3. Run **Duplicate webhook**; expect `DUPLICATE_NO_EFFECT` and one existing effect, not a second.
4. Run **Timeout and recovery**; expect `INDETERMINATE`, then select **Reconcile safely** and expect `RECONCILED_CONFIRMED`.
5. Approve the exact hash as reviewer, then run the handoff drill; expect `Ownership accepted`.

## Error and recovery rules

- **Validation error:** correct the command shape; do not bypass parsing.
- **Restricted data:** stop before adapter access. Remove the prohibited field at its authorized source; never copy its value into logs or evidence.
- **Unknown source or capability:** remain blocked until an owner adds authoritative source and an explicit sandbox capability.
- **Timeout after possible commit:** do not retry. Preserve the operation key, enter `INDETERMINATE`, perform read-only provider/client reconciliation, and retry only if an authoritative read proves no effect.
- **Duplicate delivery:** return the original operation identity and create no new client effect.
- **Stale approval:** re-review the current hash. Never transfer approval from an earlier version.
- **Tampered receipt chain:** reject the bundle and replay from the immutable fixture/contract inputs.
- **Incomplete handoff:** retain builder ownership until good-path and recovery evidence plus a receiving support owner exist.

## Rollback

The current lab makes no external mutations and persists no server state. Operational rollback is therefore session reset plus Git revert of the offending change. For a future live adapter, rollback must never mean blindly reversing a possibly committed financial operation; first reconcile authoritative provider and client state, then use a separately authorized compensating action.

## Release gate

Run typecheck, lint, coverage, repeated controls, mutation proof, secret scan, production build, and Playwright. A failed detector mutation, skipped browser test, zero-step hosted run, or missing evidence class is not green. Deployment and provider actions require separate authorization and are outside this repository handoff.
