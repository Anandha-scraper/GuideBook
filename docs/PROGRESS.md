# Guidebook implementation progress

## Phase 0 — Bootstrap

- Initialized the reachable empty existing repository with a minimal main baseline, then switched to dev. Nothing pushed yet.
- Added one npm workspace and lockfile, pinned Next.js 16.5.3 / React 19.3.1 / TypeScript, Tailwind, Fieldnotes tokens and supplied vector brand assets.
- Self-hosted font packages avoid runtime font-provider requests.
- Baseline production build passed. Lint and strict typechecks passed; all 9 deployment-classifier tests passed. A font/build baseline was verified. Resolving a jsdom runtime compatibility warning before component tests.
- Handoff, private setup, local files and test artifacts are ignored.

No resources provisioned or deployed. Production integration remains a later gate.

## Phase 1 — Role shell

Signed local demo sessions, role redirects, scoped APIs, responsive tiled sidebar, mobile bottom navigation and accessible drawer are implemented. The four shell/role browser tests passed. Demo authentication is rejected in production even when the demo environment flag is set.

## Phase 2 — Evening demo

All Student, HoD and Mentor destinations are implemented with deterministic synthetic records (960 students, 24 assigned mentees), filterable Chart.js charts, numeric alternatives, GitHub calendar/date inspection, scoped details, local goals/reviews and simulated read-only mapping/validation/publication. All 12 browser tests passed, including seven required widths and axe on login, all dashboards and wizard. Unit/API tests and production web build passed. The final clean-install regression also passed on Node 24.15.0 / Firebase 13.5.1.

## Phases 3–4 — Local backend foundation

Real Firebase Auth token/session exchange, provisioned UID roles and SQL-scoped read repositories are implemented. SQL Connect schema and generated Admin SDK compile locally. Auth/SQL/Functions emulator tests passed 12/12: own/assigned/department scope, direct connector denial, revocation, unique registration constraints, locked/idempotent imports, invalid/empty source preservation, absent-row retention and atomic rollback.

The Firebase web SDK audit identified vulnerable older SDK transitive dependencies. Moved to existing Node 24.15.0 and patched Firebase 13.5.1, with official App Hosting / Cloud Run runtime support and Firebase CLI support checked. The final production dependency audit reports zero vulnerabilities.

Real Google account/source credentials and actual cloud IDs are absent. Google login and the read-only live workspace are gated on confirmed configuration. Real review writes and source connection administration remain blocked until departmental policy approval. The production UI does not substitute demo fixtures.


## Final local gate — 31 December 2026

Clean `npm ci --no-audit` completed successfully using the pinned Node 24.15.0 runtime. Lint, strict types, Functions build, production Next.js build and the complete local checks passed:

| Suite | Passed |
|---|---:|
| Vitest unit/component/provider | 24 |
| Node deployment classifier / preflight | 11 |
| Next Route Handler integration | 14 |
| Real Auth / SQL Connect / Functions emulators | 12 |
| Playwright journeys / viewport / axe | 12 |
| Total | 73 |

`npm run audit:production`: zero vulnerabilities. Production server was started locally with `GUIDEBOOK_MODE=demo` deliberately set: demo session POST returned 404; session and students APIs returned 401; login contained no demo role selector. No live Google, Sheets or GitHub credentials/data were used. Scheduled trigger registration is defined, while the actual scheduler trigger is not exercised by the Auth/SQL/Functions-only emulator run; its guarded import engine is tested directly.

The complete command including production audit also passed on GitHub for the initial implementation commit: https://github.com/Anandha-scraper/GuideBook/actions/runs/52926701294. Test screenshots initially caused a Playwright caret-style hydration warning during capture; normal functional journeys were clean. Capture now preserves the initial caret style; all three responsive/axe cases passed again without the hydration warning before push.

## Production status

The complete evening UI is ready as a local demo. The real backend and import transaction foundation are tested locally; richer live dashboard composition, real provider authorization, departmental write/export/assessment policies, production sizing/backup/monitoring, repository environment/branch protections and actual release smoke checks remain open. Deployment configuration is committed with fail-closed setup/readiness gates. No cloud release or paid provisioning has occurred.


Final UI review corrected the selected-month contribution date/range and replaces unavailable coding records with an explicit empty state instead of a zero-progress chart. Lint, types, all 12 browser cases (including new assertions for these states), axe/viewport checks and the production build passed again. The follow-up dev push triggers a fresh full GitHub run.

## Approved free Hosting release — 31 December 2026

The owner approved a free Firebase Hosting demo, then explicitly approved implementation, promotion and deployment. A separate `apps/demo` static export reuses all Fieldnotes client UI/assets and pure fictional fixtures. Its browser adapter validates and bounds localStorage, preserves edits across role switching, supports reset/corrupt/blocked-storage recovery, and never calls a backend. Existing live server authentication and authorization remain intact. Detail links use student query parameters on finite exported pages; known deep links refresh and unknown routes/APIs return 404.

The existing department project/site is `guidebook-cse`; billing was verified disabled. A dedicated Hosting deployment identity uses short-lived GitHub OIDC restricted to the exact repository, main ref, deployment workflow and push event. The active workflow publishes only tested Hosting static files; the live deployment scaffold is now a nonexecuting example. Full final regression and remote release verification are recorded below once completed.

Local release verification passed: lint, strict types, Functions build, production web build, static production build/artifact checks and zero production audit vulnerabilities. Suite totals are 28 unit/component/provider, 14 Node classifier/preflight, 14 Route Handler integration, 12 real Auth/SQL/Functions emulator, 12 existing web browser and 9 static browser checks: **89 checks**. Static checks cover all role destinations, direct detail refresh, chart filters, saved/reset goals and reviews, failed/corrected imports, corrupt/blocked storage, seven widths, mobile navigation and axe. Browser assertions observe no API or external provider calls. Goal interaction was corrected after a timing failure, then affected unit/build/browser suites were rerun successfully.

GitHub main protection was prepared with required PRs, the existing CI check, up-to-date branches and conversation resolution, applying to admins and preventing force pushes/deletion. GitHub subsequently confirmed that the main protection rule was created and applies to main before promotion. The release PR and its linked Actions runs record final remote CI and deployment results: https://github.com/Anandha-scraper/GuideBook/pull/1.
