# Failing-before evidence

## Critical restricted-field detector

Before the detector was implemented, `runPreflight` returned `SANDBOX_ACCEPTED` and counted one adapter call for every payload. The focused control was run against that intentionally incomplete source:

```text
npm.cmd run test -- tests/acceptance/restricted-field.control.test.ts --reporter=verbose
Exit code: 1
Expected: BLOCKED_RESTRICTED_FIELD, adapterCallCount 0
Received: SANDBOX_ACCEPTED, adapterCallCount 1
Test files: 1 failed
Tests: 1 failed
```

The incomplete source was not committed. After implementing the recursive detector, the focused control passed. The mutation harness now recreates the relevant bad condition through `FIDO_TEST_DISABLE_DETECTOR=restricted-field`, requires the control to fail, restores the detector, and requires two passes. This proves the assertion depends on the detector rather than an adjacent mechanism.
