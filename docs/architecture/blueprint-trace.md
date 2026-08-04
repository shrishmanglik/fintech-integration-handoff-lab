# Blueprint-to-implementation trace

The governed blueprint was treated as design authority for a Phase 2 synthetic proof. Employer role context was input, not evidence of employer demand, affiliation, or adoption.

| Control                       | Implemented evidence                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| FIDO-AT01 source authority    | Source ID, official authority class, owner, capture time, version, and digest; missing authority blocks before adapter   |
| FIDO-AT02 stale approval      | Server contract, accepted-run contract, and requested artifact hashes must match                                         |
| FIDO-AT03 adapter authority   | Sandbox-only environment and capability allowlist                                                                        |
| FIDO-AT04 duplicate/timeout   | Duplicate requires an accepted original receipt and creates no second effect; possible commit remains indeterminate      |
| FIDO-AT05 self-approval       | Strict command schema accepts no caller-supplied approver role; the reviewer drill is fixed server-side                  |
| FIDO-AT06 evidence tampering  | Receipt-chain verifier rejects a rewritten action                                                                        |
| FIDO-AT07 model independence  | Complete good path with structurally zero model calls                                                                    |
| FIDO-AT08 non-builder handoff | Server-derived positive, reconciled, approval, and receipt-chain evidence is required for the fixed receiving-role drill |
| FIDO-AT09 restricted data     | Field-path detector blocks before adapter/model and does not retain the value                                            |
| FIDO-AT10 recovery            | An open indeterminate case plus read-only provider/client record digests is required to reconcile                        |
| FIDO-AT11 ROI honesty         | Commercial phase refuses viability language without baseline evidence                                                    |
| FIDO-AT12 phase discipline    | Production and recurring-product phases remain blocked on missing evidence                                               |

Automated mappings live in `tests/acceptance/controls.test.ts`. The restricted-field and same-operation idempotency production paths have separate mutation controls, so the suite must fail when either detector is disabled.
