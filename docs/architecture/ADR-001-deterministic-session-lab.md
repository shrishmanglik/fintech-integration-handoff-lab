# ADR-001: Deterministic session-scoped integration lab

- Status: accepted
- Date: 2026-08-01
- Scope: implemented Phase 2 vertical

## Context

The build must demonstrate a commercially coherent integration handoff without credentials, private data, fabricated demand, or provider mutation. The consequential failure classes are adjacent checks: a source exists but is not authoritative; a request has a key but is unsafe to retry; a response timed out but may have committed; an approval exists but targets an earlier artifact; a builder says the work is handed off but no independent owner can operate it.

## Decision

Use a Next.js 16 TypeScript modular monolith with six inward-facing boundaries:

1. Zod domain contracts parse all source, provider, fixture, command, report, approval, handoff, and receipt shapes.
2. Pure policies decide source authority, restricted-field presence, adapter scope, approval freshness, and separation of duties.
3. A deterministic synthetic engine models only declared sandbox capabilities and explicit transport outcomes.
4. The service orchestrates commands without importing UI or network state.
5. The API parses commands and returns typed deterministic results.
6. The client store retains only the current browser-session evidence journey.

Canonical JSON and SHA-256 bind contracts and receipts. A timeout after possible commit remains `INDETERMINATE` until a read-only reconciliation function returns provider/client agreement. Approval uses the exact contract hash. Handoff requires both a positive run and a reconciled timeout, operated by a non-builder role.

## Persistence decision

Persistence is intentionally absent. The implemented acceptance question does not require authentication, tenancy, or cross-session retention. Adding a database here would create undeveloped security and operational claims without improving the primary recruiter-inspectable journey.

If evidence retention becomes an authorized requirement, the next architecture slice is Supabase Postgres with:

- tenant identity derived from authenticated server claims;
- RLS enabled and tested on every table;
- append-only receipt events and immutable artifact digests;
- no service-role credential in browser code;
- explicit retention and deletion policy;
- negative cross-tenant tests that fail before the policies are restored.

That is proposed architecture, not an implemented schema or provider claim.

## Consequences

Positive:

- Fresh clones run without credentials or provider accounts.
- Deterministic tests can cover the entire implemented decision surface.
- The human authority boundary is visible rather than hidden in prose.
- Failure and recovery behavior are reproducible.

Tradeoffs:

- State resets with the browser session.
- Provider latency, signature libraries, account modes, and live webhook delivery are not proven.
- Receipt hashes demonstrate internal tamper evidence, not external timestamping or non-repudiation.
