# ADR-001: Deterministic session-scoped integration lab

- Status: accepted
- Date: 2026-08-01
- Scope: implemented Phase 2 vertical

## Context

The build must demonstrate a commercially coherent integration handoff without credentials, private data, fabricated demand, or provider mutation. The consequential failure classes are adjacent checks: a source exists but is not authoritative; a request has a key but is unsafe to retry; a response timed out but may have committed; an approval exists but targets an earlier artifact; a builder says the work is handed off but no independent owner can operate it.

## Decision

Use a Next.js 16 TypeScript modular monolith with six inward-facing boundaries:

1. Zod domain contracts parse all source, provider, fixture, command, report, approval, handoff, and receipt shapes.
2. Pure policies decide source authority, restricted-field presence, adapter scope, duplicate prerequisites, and indeterminate outcomes.
3. A deterministic synthetic engine models only declared sandbox capabilities and explicit transport outcomes.
4. The service owns ephemeral in-process session evidence and derives approval, reconciliation, and handoff decisions from it rather than caller assertions.
5. The API parses commands and returns typed deterministic results.
6. The client store retains the current browser view and an opaque session identifier; it has no authority to assert completed evidence or actor roles.

Canonical JSON and SHA-256 bind contracts and receipts. A timeout after possible commit remains `INDETERMINATE` until the session contains an open case and read-only provider/client fixture digests that agree on one effect. Approval requires the server contract hash and a receipt-verified accepted run. Handoff derives its evidence bundle from session reports and a fixed receiving-role simulation; callers cannot supply decisions or role labels.

## Persistence decision

Durable persistence is intentionally absent. The implemented acceptance question uses ephemeral in-process state but does not require authentication, tenancy, or cross-session retention. Adding a database here would create undeveloped security and operational claims without improving the primary recruiter-inspectable journey.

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

- State resets with the browser session, explicit reset command, or server process.
- Provider latency, signature libraries, account modes, and live webhook delivery are not proven.
- Receipt hashes demonstrate internal tamper evidence, not external timestamping or non-repudiation.
