# Evidence manifest

Evidence state is separated by source class. A stronger layer is never inferred from a weaker one.

## Local implementation truth

| Claim                                                                                              | Status                     | Evidence                                                                                                                            |
| -------------------------------------------------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Isolated branch starts from public `main` SHA `8a48e22ee4b2552e50ec946d18968a89378a4600`           | VERIFIED                   | local Git and GitHub API preflight                                                                                                  |
| Blueprint digest is SHA-256 `122DE42DD86A34F271E61CC4B3F4F873B765883626A5D554CF7E4D537CE57B18`     | VERIFIED                   | local complete-file digest; blueprint itself is governed input and not copied into this repo                                        |
| Restricted data blocks before adapter/model                                                        | VERIFIED                   | failing-before, focused positive, killed mutant, two restored passes                                                                |
| Evidence-bound normal, duplicate, timeout, reconciliation, approval, bundle, and handoff paths run | VERIFIED                   | exact automated counts in `validation.md`; manual browser journey                                                                   |
| Production build completes                                                                         | VERIFIED                   | local `next build` exit 0                                                                                                           |
| Repository text secret scan                                                                        | VERIFIED                   | 55 tracked/product text files scanned, 0 common secret-shape matches                                                                |
| UI is responsive and automatically detectable WCAG A/AA issues are absent on tested pages          | VERIFIED within test scope | axe browser test plus 390px overflow test; not a complete accessibility audit                                                       |
| Durable persistence/schema/RLS exists                                                              | NOT IMPLEMENTED            | only ephemeral in-process session state exists; future Supabase/RLS architecture is proposed                                        |
| Framework dependency audit is clean                                                                | GAP                        | current stable Next tree reports PostCSS and optional Sharp advisories; reviewed input paths are unreachable in this undeployed lab |

## GitHub committed truth

| Claim                          | Status                            | Evidence                                                                                                                                                                                                 |
| ------------------------------ | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repository visibility          | VERIFIED PUBLIC                   | GitHub repository metadata checked before clone                                                                                                                                                          |
| Build branch                   | MUTABLE - VERIFY LIVE             | [`dev/fintech-integration-handoff-lab-initial-build`](https://github.com/shrishmanglik/fintech-integration-handoff-lab/tree/dev/fintech-integration-handoff-lab-initial-build); verify the live head SHA |
| Pull request                   | MUTABLE - VERIFY LIVE             | [current pull requests](https://github.com/shrishmanglik/fintech-integration-handoff-lab/pulls); the exact PR receipt is created after this immutable manifest is committed                              |
| Hosted CI                      | UNKNOWN UNTIL REAL STEPS COMPLETE | [workflow runs](https://github.com/shrishmanglik/fintech-integration-handoff-lab/actions/workflows/ci.yml); a badge or queued/zero-step run is not passing evidence                                      |
| Merge/default-branch inclusion | NOT AUTHORIZED / NOT DONE         | PR must remain unmerged                                                                                                                                                                                  |
| Deployment                     | NOT AUTHORIZED / NOT DONE         | no production or preview deployment requested                                                                                                                                                            |

## Provider, customer, and commercial truth

| Claim                                                                                     | Status                |
| ----------------------------------------------------------------------------------------- | --------------------- |
| Stripe account, SDK, credential, API request, webhook delivery, or payment mutation       | NOT USED / NOT PROVEN |
| Supabase project, authentication, database, RLS, or provider mutation                     | NOT USED / NOT PROVEN |
| Customer, user, demand, purchase intent, revenue, ROI, benchmark, outcome, or testimonial | UNKNOWN / NOT CLAIMED |
| Employer affiliation, endorsement, internal material, or demand                           | NOT CLAIMED           |
| Compliance certification or production readiness                                          | NOT CLAIMED           |
