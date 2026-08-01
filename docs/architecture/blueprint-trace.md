# Blueprint-to-implementation trace

The governed blueprint was treated as design authority for a Phase 2 synthetic proof. Employer role context was input, not evidence of employer demand, affiliation, or adoption.

| Control                       | Implemented evidence                                                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| FIDO-AT01 source authority    | Source ID, official authority class, owner, capture time, version, and digest; missing authority blocks before adapter |
| FIDO-AT02 stale approval      | Exact artifact and approved hashes must match                                                                          |
| FIDO-AT03 adapter authority   | Sandbox-only environment and capability allowlist                                                                      |
| FIDO-AT04 duplicate/timeout   | Duplicate creates no second effect; possible commit remains indeterminate                                              |
| FIDO-AT05 self-approval       | Implementer cannot approve the artifact                                                                                |
| FIDO-AT06 evidence tampering  | Receipt-chain verifier rejects a rewritten action                                                                      |
| FIDO-AT07 model independence  | Complete good path with structurally zero model calls                                                                  |
| FIDO-AT08 non-builder handoff | Positive and reconciled evidence plus a named support owner are required                                               |
| FIDO-AT09 restricted data     | Field-path detector blocks before adapter/model and does not retain the value                                          |
| FIDO-AT10 recovery            | Read-only provider/client reconciliation closes indeterminate state                                                    |
| FIDO-AT11 ROI honesty         | Commercial phase refuses viability language without baseline evidence                                                  |
| FIDO-AT12 phase discipline    | Production and recurring-product phases remain blocked on missing evidence                                             |

Automated mappings live in `tests/acceptance/controls.test.ts`. The critical restricted-field preflight has a separate mutation control so the suite must fail when that detector is disabled.
