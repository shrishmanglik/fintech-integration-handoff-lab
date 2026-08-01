# Threat model

## Protected assets

- restricted financial or identity fields;
- operation identity and exactly-once client effects;
- contract/source integrity;
- approval freshness and separation of duties;
- evidence receipt integrity;
- honest product/provider/commercial claims.

## Trust boundaries

1. Browser to `POST /api/lab`: commands are untrusted and parsed with Zod.
2. Service to domain: only parsed commands enter deterministic policy functions.
3. Domain to synthetic adapter: policy must pass before adapter construction or call accounting.
4. Builder to reviewer: approval is a distinct role bound to the current artifact hash.
5. Implementer to support owner: handoff needs evidence prerequisites and a non-builder owner.

## Material threats and controls

| Threat                     | Implemented control                                                                      | Residual boundary                                               |
| -------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Restricted field egress    | Recursive field-name detector before adapter/model; values excluded from report/receipt  | Field-name rules do not replace full DLP or classification      |
| Duplicate financial effect | Stable operation identity; duplicate delivery links to original and increments no effect | Synthetic engine does not prove a live provider account         |
| Unsafe retry after timeout | State remains `INDETERMINATE`; only read-only reconciliation closes it                   | Provider-specific polling/backoff is not implemented            |
| Stale or self approval     | Exact-hash match and non-builder role gate                                               | UI role simulation is not authentication                        |
| Receipt rewriting          | Canonical payload digest and chained hashes; tamper test                                 | No external timestamp/notary exists                             |
| Capability escalation      | Sandbox environment and declared capability allowlist                                    | No live credential scope is present to inspect                  |
| Secret disclosure          | No secrets required; `.env*` ignored; repository text scanner                            | Scanner patterns are defense-in-depth, not exhaustive detection |
| Misleading evidence        | `/proof`, README, and manifest separate local, GitHub, provider, and commercial truth    | External claims require their own evidence class                |

## Provider semantics used as design input

The synthetic contract follows two public Stripe semantics: POST retry behavior is bound to an idempotency key and changed parameters for the same key are rejected; webhook receivers must verify signatures and handle duplicate events. The implementation does not use the Stripe SDK, credentials, account, or network.

## Out of scope

Authentication, tenant isolation, database RLS, provider credentials, live webhooks, production payments, PCI scope determination, external penetration testing, compliance certification, incident response SLAs, and customer data are not implemented or claimed.
