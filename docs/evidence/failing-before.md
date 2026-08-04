# Failing-before evidence

## Production-path restricted-field detector

With `FIDO_TEST_DISABLE_DETECTOR=restricted-field`, the committed control invokes the shipped `handleLabCommand -> executeFixture` path and fails:

```text
tests/acceptance/restricted-field.control.test.ts
Expected: BLOCKED_RESTRICTED_FIELD, adapterCallCount 0
Received: SANDBOX_ACCEPTED, adapterCallCount 1
Test files: 1 failed
Tests: 1 failed
```

The mutation harness requires that failure, restores the detector, and requires the production-path control to pass twice.

## Same-operation idempotency

The distinct review replayed `good-payment` twice in one fresh session. Before the guard, the focused regression control failed:

```text
tests/integration/lab-service.test.ts
Expected: DUPLICATE_NO_EFFECT, adapterCallCount 0
Received: SANDBOX_ACCEPTED, adapterCallCount 1
Test files: 1 failed
Tests: 1 failed, 8 passed
```

The correction applies idempotency to every previously accepted operation key, not only a separately labelled duplicate fixture. A dedicated production-path mutation control now disables `idempotency`, requires that control to fail, restores the detector, and requires two clean passes. Combined result: `ALL_MUTANTS_KILLED_RESTORED_PASS_TWICE`.

## Evidence-bound session authority

An independent review found that the first implementation accepted caller assertions instead of authoritative session evidence. Four focused API controls were added and run before the correction:

```text
npm run test -- tests/integration/api-authority.control.test.ts --reporter=verbose
Exit code: 1
Test files: 1 failed
Tests: 4 failed

empty hashes -> APPROVED_EXACT_HASH
caller-asserted decisions -> HANDOFF_ACCEPTED
duplicate before original -> DUPLICATE_NO_EFFECT
reconcile before open timeout -> RECONCILED_CONFIRMED
```

After correction, strict API schemas reject caller-supplied role/evidence fields, approval binds to the current server contract and a receipt-verified accepted run, handoff derives its bundle from server session evidence, a duplicate requires an accepted original receipt, and reconciliation requires a recorded indeterminate case with read-only provider/client fixture digests. The same four tests then pass.
