# Validation evidence

Evidence date: 2026-08-01. Environment: Windows, local isolated branch, Node.js/npm locked by `package-lock.json`. Hosted CI is reported separately after the pull request runs.

## Local results

| Gate             | Command                 | Exact result                                                                                                   |
| ---------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| TypeScript       | `npm run typecheck`     | PASS, exit 0                                                                                                   |
| ESLint           | `npm run lint`          | PASS, 0 warnings, exit 0                                                                                       |
| Vitest           | `npm run test`          | PASS, 7 files, 41/41 tests                                                                                     |
| Coverage         | `npm run test:coverage` | PASS; statements 92.13% (164/178), branches 87.40% (118/135), functions 97.05% (33/34), lines 95.67% (155/162) |
| Controls twice   | `npm run test:controls` | PASS_TWICE; 12/12 acceptance tests on run 1 and 12/12 on run 2                                                 |
| Mutation         | `npm run test:mutation` | MUTANT_KILLED_RESTORED_PASS_TWICE; mutant exit 1, restored exits 0 and 0                                       |
| Secret shapes    | `npm run scan:secrets`  | PASS; 55 tracked/product text files scanned, 0 matches                                                         |
| Production build | `npm run build`         | PASS; routes `/`, `/_not-found`, `/api/lab`, `/proof`, `/workspace`                                            |
| Browser          | `npm run test:e2e`      | PASS, 3/3: primary journey plus bundle download, WCAG A/AA automated scan, 390px overflow                      |
| API authority    | focused Vitest          | PASS, 4/4 after failing 4/4 before correction                                                                  |
| Production audit | `npm audit --omit=dev`  | GAP, exit 1: three high advisories in framework-owned PostCSS/optional Sharp; reviewed input paths unreachable |
| Manual browser   | Playwright CLI          | PASS: complete workflow and full-page screenshot visually inspected                                            |

## Instrument defects corrected during validation

- ESLint 10 was incompatible with the pinned Next.js lint plugin before application lint executed. ESLint was pinned to compatible 9.39.5; no rule was suppressed.
- Port 3210 was occupied by an unrelated process. It was not killed. Playwright moved to isolated port 41791.
- The first primary browser assertion matched several intentional `INDETERMINATE` labels. It was scoped to the evidence rail and then the complete browser suite passed.
- Visual QA found a favicon 404. A repository-native SVG icon was added and the browser console was rechecked.

The instrument defects above are not counted as product-control failures. The product failing-before control is retained separately in `failing-before.md`.

## Independent-review correction

The first immutable review found caller-asserted approval/handoff evidence, fixture-label duplicate/reconciliation outcomes, and a mutation gate aimed at an unused function. Four API authority controls failed before correction. The corrected service derives decisions from ephemeral server session evidence, the production-path mutant fails, and all local gates above pass. GitHub/PR and independent-review truth must be re-verified at the corrected immutable SHA; an earlier green run does not transfer.
