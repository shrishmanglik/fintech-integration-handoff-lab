# Evidence manifest

Evidence state is separated by source class. A stronger layer is never inferred from a weaker one.

## Local implementation truth

| Claim                                                                                          | Status                     | Evidence                                                                                     |
| ---------------------------------------------------------------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------- |
| Isolated branch starts from public `main` SHA `8a48e22ee4b2552e50ec946d18968a89378a4600`       | VERIFIED                   | local Git and GitHub API preflight                                                           |
| Blueprint digest is SHA-256 `122DE42DD86A34F271E61CC4B3F4F873B765883626A5D554CF7E4D537CE57B18` | VERIFIED                   | local complete-file digest; blueprint itself is governed input and not copied into this repo |
| Restricted data blocks before adapter/model                                                    | VERIFIED                   | failing-before, focused positive, killed mutant, two restored passes                         |
| Normal, duplicate, timeout, reconciliation, approval, and handoff paths run                    | VERIFIED                   | 39 Vitest tests and 3 Playwright tests; manual browser journey                               |
| Production build completes                                                                     | VERIFIED                   | local `next build` exit 0                                                                    |
| Repository text secret scan                                                                    | VERIFIED                   | 66 text files scanned, 0 common secret-shape matches                                         |
| UI is responsive and automatically detectable WCAG A/AA issues are absent on tested pages      | VERIFIED within test scope | axe browser test plus 390px overflow test; not a complete accessibility audit                |
| Persistence/schema/RLS exists                                                                  | NOT IMPLEMENTED            | no database is used; future Supabase/RLS architecture is proposed only                       |

## GitHub committed truth

| Claim                          | Status                            | Evidence                                                                                                                                                                                                                                                  |
| ------------------------------ | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repository visibility          | VERIFIED PUBLIC                   | GitHub repository metadata checked before clone                                                                                                                                                                                                           |
| Build branch                   | MUTABLE - VERIFY LIVE             | [`dev/fintech-integration-handoff-lab-initial-build`](https://github.com/shrishmanglik/fintech-integration-handoff-lab/tree/dev/fintech-integration-handoff-lab-initial-build); local implementation commit `cc94e05`, recruiter package commit `ef2174d` |
| Pull request                   | MUTABLE - VERIFY LIVE             | [current pull requests](https://github.com/shrishmanglik/fintech-integration-handoff-lab/pulls); the exact PR receipt is created after this immutable manifest is committed                                                                               |
| Hosted CI                      | UNKNOWN UNTIL REAL STEPS COMPLETE | [workflow runs](https://github.com/shrishmanglik/fintech-integration-handoff-lab/actions/workflows/ci.yml); a badge or queued/zero-step run is not passing evidence                                                                                       |
| Merge/default-branch inclusion | NOT AUTHORIZED / NOT DONE         | PR must remain unmerged                                                                                                                                                                                                                                   |
| Deployment                     | NOT AUTHORIZED / NOT DONE         | no production or preview deployment requested                                                                                                                                                                                                             |

## Provider, customer, and commercial truth

| Claim                                                                                     | Status                |
| ----------------------------------------------------------------------------------------- | --------------------- |
| Stripe account, SDK, credential, API request, webhook delivery, or payment mutation       | NOT USED / NOT PROVEN |
| Supabase project, authentication, database, RLS, or provider mutation                     | NOT USED / NOT PROVEN |
| Customer, user, demand, purchase intent, revenue, ROI, benchmark, outcome, or testimonial | UNKNOWN / NOT CLAIMED |
| Employer affiliation, endorsement, internal material, or demand                           | NOT CLAIMED           |
| Compliance certification or production readiness                                          | NOT CLAIMED           |

## Governance gaps corrected

- The originating dispatch named stale `C:\MDS` authority paths. Live verification and founder correction established `C:\AGI` as the current Tier 1 harness root; authority loading was repeated there. Status: **corrected GAP**.
- The Development Studio backlog had no matching task row. The direct founder work order supplied the repository, path, branch, acceptance contract, publication authority, and stop conditions. Shared governance files were not modified because the authorized collision surface is only this repository. Status: **recorded GAP; build authority resolved by founder work order**.
