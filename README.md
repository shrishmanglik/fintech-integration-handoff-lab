# Fintech Integration Handoff Lab

[![Pull request validation](https://github.com/shrishmanglik/fintech-integration-handoff-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/shrishmanglik/fintech-integration-handoff-lab/actions/workflows/ci.yml)

A real, runnable reference product for qualifying, proving, recovering, approving, and handing off a fintech integration. It uses synthetic data and a Stripe-compatible reference contract, makes zero provider or model calls, and keeps every consequential decision inspectable.

This is an independent portfolio project. It is not affiliated with Stripe or any employer, and it makes no claim of customer adoption, demand, revenue, compliance certification, or production deployment.

![Completed source-to-handoff workspace](docs/screenshots/workspace-handoff.png)

## The problem

Integration projects often prove the happy-path API call and leave the expensive questions for handoff: Was the source authoritative? Could restricted data escape? Can a retry double-apply an effect? What happens after a timeout that may have committed? Did a non-builder approve the exact artifact? Can another engineer operate it without the implementer?

The primary user is an implementation or forward-deployed engineer preparing a payment integration for independent acceptance. The receiving user is the reviewer or support owner who needs evidence, not a verbal assurance.

## The workflow

The `/workspace` journey exercises one source-bound synthetic payment contract:

1. Accept a valid sandbox payment and record one client effect.
2. Block a prohibited banking field before adapter or model access.
3. Link a duplicate webhook to an accepted original receipt without a second effect.
4. Hold a timeout in `INDETERMINATE`; never convert uncertainty into success.
5. Reconcile provider and client state only when an indeterminate case and matching read-only evidence records exist.
6. Run a server-defined independent-reviewer simulation against the exact current contract hash and a receipt-verified accepted run.
7. Derive a receiving-role handoff bundle from server-held session evidence and download it for inspection.

Each run returns a typed decision trace and hash-chained receipts. The UI exposes adapter calls, model calls, client effects, receipt count, current state, and contract hash. Ephemeral in-process session state binds the sequence; callers cannot submit completed decisions or role labels as evidence.

## Architecture

```mermaid
flowchart LR
  UI["Next.js workspace"] --> API["Typed /api/lab boundary"]
  API --> Service["Lab service"]
  Service --> Policies["Deterministic policy gates"]
  Policies --> Engine["Synthetic adapter engine"]
  Engine --> Receipts["Canonical hash-chained receipts"]
  Receipts --> UI
  Policies -->|"blocked"| UI
  Human["Independent reviewer / support owner"] --> Service
```

The repository is a Next.js 16 modular monolith. Zod schemas define source, provider contract, fixture, command, execution report, approval, handoff, and receipt boundaries. Pure domain functions own policy decisions. The API strictly parses every command before the service boundary. The service owns ephemeral session evidence; Zustand holds the corresponding browser view.

No database is used because the implemented workflow deliberately has no cross-session persistence. Therefore this repository makes no database or RLS claim. If persistence is added, the proposed design uses Supabase Postgres and requires RLS on every table before the feature can ship. See [architecture decisions](docs/architecture/ADR-001-deterministic-session-lab.md) and [data contracts](docs/architecture/data-contracts.md).

## Deterministic, AI, and human authority

| Layer         | Implemented authority                                                                                                                                                                                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deterministic | Strict schema parsing, source ownership/digest checks, restricted-field detection, capability/environment scope, original-bound duplicate decisions, indeterminate cases, evidence-bound reconciliation, receipt-chain validation, server-contract approval, and derived handoff completeness |
| AI            | None at runtime. Model-call count is structurally `0`; no API key, provider account, inference, or model output is required. A future mapping assistant remains proposed and must not gain execution authority.                                                                               |
| Human         | The runnable product simulates independent reviewer and receiving-support roles; the server fixes those roles and derives their evidence instead of trusting caller labels. Real authentication, identity proof, and production/provider mutations remain outside this lab.                   |

## Run it locally

Prerequisites: Node.js 20.9+ (Node 22 is used in CI) and npm.

```bash
git clone https://github.com/shrishmanglik/fintech-integration-handoff-lab.git
cd fintech-integration-handoff-lab
npm ci
npm run dev
```

Open `http://localhost:3000/workspace`. No environment variables, credentials, database, provider account, or seeded user is required.

Reproducible demo:

1. Run each fixture from top left to bottom right.
2. On **Timeout and recovery**, observe `INDETERMINATE`, then choose **Reconcile safely**.
3. Choose **Approve as reviewer**, then **Run handoff drill**.
4. Download the evidence bundle and inspect its contract hash, approval digest, completed decisions, receipt hashes, and bundle digest.
5. Confirm the five workflow steps are complete and the evidence rail remains explicit about the latest consequential state.

## Verification

```bash
npm run typecheck
npm run lint
npm run test:coverage
npm run test:controls
npm run test:mutation
npm run scan:secrets
npm run build
npm run test:e2e
```

The current evidence run records exact Vitest and Playwright counts in [validation evidence](docs/evidence/validation.md). The acceptance suite maps twelve blueprint controls. `test:controls` runs that control suite twice. `test:mutation` separately disables the restricted-field and idempotency detectors on shipped service/domain paths, requires each control to fail, restores each detector, and requires two clean passes. Coverage thresholds are enforced at 80% for statements, branches, functions, and lines.

## Security and privacy

- Every executable fixture is visibly synthetic. There are no fabricated customers, users, testimonials, or outcomes.
- Restricted-field detection runs before adapter construction; receipts retain a path and digest, never the restricted value.
- The adapter is a local synthetic boundary with an allowlisted sandbox capability set. There is no provider SDK or credential path.
- Timeout after possible commit is not retried automatically. Read-only reconciliation is required.
- Duplicate events require an accepted original operation and include its terminal receipt hash; they create no new effect.
- Reconciliation requires a server-recorded indeterminate case plus read-only synthetic provider/client record digests.
- Approval input is limited to the current artifact hash; the server requires an accepted receipt chain and supplies the fixed independent-reviewer simulation.
- Handoff accepts no caller-supplied decisions or roles. It derives and exports a digest-bound bundle from server session evidence.
- The text secret scan checks common private-key, provider-key, access-key, and assigned-secret shapes.

See the [threat model](docs/security/threat-model.md) and [operator runbook](docs/operations/runbook.md). These controls are implementation evidence, not a compliance certification or external security assessment.

Known upstream risk: as of 2026-08-01, `npm audit --omit=dev` reports advisories in Next 16.2.12's framework-owned PostCSS 8.4.31 and optional Sharp 0.34.5 dependencies. This lab accepts no CSS/image uploads, has no runtime CSS processor, imports neither `next/image` nor Sharp, and is not deployed, so the reviewed exploit paths are not reachable in the implemented surface. The lockfile should move to a supported stable Next release once it carries patched PostCSS and Sharp ranges; framework-owned pins are not silently overridden. See the [PostCSS](https://github.com/advisories/GHSA-r28c-9q8g-f849) and [Sharp](https://github.com/advisories/GHSA-f88m-g3jw-g9cj) advisories.

## Commercial hypothesis and evidence boundary

The commercial hypothesis is that implementation teams will pay to shorten source qualification, acceptance evidence, and non-builder handoff for regulated integrations. That hypothesis is **unvalidated**. Named buyers, purchase intent, baseline time/cost, repeat usage, and willingness to pay remain `UNKNOWN`.

Implemented now:

- A complete synthetic payment-integration acceptance vertical.
- Evidence-bound normal, prohibited, duplicate, indeterminate, recovery, approval, bundle export, and ownership paths.
- Typed API/service/domain boundaries, deterministic receipts, accessible responsive UI, tests, CI, and operating documentation.

Proposed, not claimed:

- Live provider adapters or credentials.
- Supabase authentication, persistence, tenancy, or RLS policies.
- Runtime AI assistance.
- Customer deployments, production outcomes, demand, revenue, ROI, or compliance certification.

The in-product `/proof` page and [evidence manifest](docs/evidence/manifest.md) separate local implementation truth, GitHub truth, and provider/customer truth.

## Roadmap

Advancement is evidence-gated, not date-gated:

1. Validate the problem and handoff workflow with named authorized practitioners.
2. Add Supabase persistence only when cross-session evidence retention is required; ship tenant isolation and RLS on every table in the same change.
3. Add one credential-free provider contract test harness, then a separately authorized sandbox adapter.
4. Measure independent setup and recovery completion by a non-builder.
5. Evaluate AI mapping assistance only for genuinely ambiguous fields, with deterministic output checks and no execution authority.

## Repository guide

- `src/domain` — typed contracts and pure deterministic controls
- `src/evidence` — canonical hash-chain receipts
- `src/services` — use-case boundary
- `src/app/api/lab` — parsed HTTP boundary
- `src/components` and `src/store` — accessible session workflow
- `tests` — unit, integration, acceptance, mutation, accessibility, responsive, and end-to-end proof
- `docs` — architecture, security, operations, blueprint trace, and evidence

Licensed under the [MIT License](LICENSE).
