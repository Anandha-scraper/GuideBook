# Free demo releases

The approved first release publishes only static synthetic demo files to **guidebook-cse** on Firebase Hosting. The project has no billing account enabled. Live SQL Connect, Functions and App Hosting remain outside this release.

## Branch and deployment flow

Work on `dev`, run `npm run ci:check`, then raise a `dev → main` PR. Main is the default branch. Only a push to main runs `.github/workflows/deploy.yml`. Dev/PR workflows run checks without cloud authentication or deployment. The main workflow runs the complete gate, selects relevant Hosting changes, stores the tested static artifact, and publishes it with the Hosting-only `firebase.demo.json`. It then runs all static browser journeys against the HTTPS site. Main protection requires the PR, **Validate local application**, up-to-date branches and resolved conversations, including for administrators; force pushes/deletion are disabled. No unavailable second reviewer is required. Avoid direct main pushes and independent Firebase branch integrations.

The demo classifier compares against the last fully successful main workflow. Demo/shared/build changes select Hosting; docs/tests and backend-only changes skip release. Untrusted baselines conservatively rebuild Hosting only. Failures do not advance the successful baseline. Re-run a failed main run after resolving an external transient failure; code fixes travel through a new dev → main PR.

## Keyless deployment identity

The deployment account is `guidebook-hosting-deploy@guidebook-cse.iam.gserviceaccount.com`, with Hosting Admin and API Keys Viewer only. GitHub uses short-lived OIDC through `projects/912152410328/locations/global/workloadIdentityPools/guidebook-github/providers/main-hosting`. The provider checks immutable repository/owner IDs, the main ref, this exact deployment workflow and the push event. No service-account JSON keys or repository cloud secrets are used. Control-plane IAM/STS APIs do not provision a paid backend.

## Verification and recovery

`npm run build:demo` produces `apps/demo/out` and checks it for server/secret markers. `npm run test:demo` tests that artifact through the Hosting emulator. `DEMO_BASE_URL=https://guidebook-cse.web.app npm run test:demo` tests HTTPS. Each release displays its commit SHA. Published files contain only fictional data; edits stay in localStorage in the visitor’s browser. Browser checks enforce zero API/provider requests. Direct known routes refresh correctly; unknown pages and APIs return 404.

Retain prior Hosting releases. To roll back after a later regression, select the previously verified release in Firebase Hosting release history and use Roll back, then send the correction through dev → main. The first deployment has no prior application release to restore. A failed post-deploy smoke requires investigation before another release; it does not mean publication was automatically reversed. Do not delete data or upgrade billing to fix a demo issue.

The active config/command cannot select SQL, Functions or App Hosting. Do not use the future live workflow example until a separately approved production phase.

## Later live production — still gated

The previous multi-target workflow is preserved as the nonexecuting `docs/live-deploy.workflow.example`. Its preflight and classifier tests remain, but it is not an active deployment path. The following requirements apply only to that future rollout.

## Owner setup before a reviewed release

Confirm a Firebase project, App Hosting backend/source-root configuration, SQL service/instance/region, Functions region, provisioned accounts/mentor assignments, source reader permissions, budget and operational owner. SQL Connect and App Hosting can incur charges. Configure backups and restore procedures before real imports. Do not infer infrastructure IDs from an email address.

Protect main against direct/force pushes and deletion; require **Validate local application** and a review. Configure a protected **production** GitHub environment with an owner reviewer. Use short-lived OIDC Workload Identity Federation restricted to this exact repository, main ref and environment, with least privilege. Do not add service-account JSON keys. Disable independent App Hosting automatic rollout.

Repository/environment variables: `PRODUCTION_ENABLED`, `RELEASE_READINESS_APPROVED`, `FIREBASE_PROJECT_ID`, `APP_HOSTING_BACKEND_ID`, `GUIDEBOOK_ORIGIN`, `FUNCTIONS_HEALTH_URL`, `SQL_CONNECT_SERVICE_ID`, `SQL_CONNECT_LOCATION`, `FUNCTION_REGION`, `WIF_PROVIDER`, `DEPLOY_SERVICE_ACCOUNT`. Migration approval is `SCHEMA_APPROVED_SHA` for the exact reviewed commit. Do not set readiness true until the live dashboard composition, source policies and operational checks are complete.

Replace the explicitly local SQL config with the reviewed production config and initialize App Hosting through the supported Firebase CLI. Verify that apps/web and shared workspace dependencies are included and handoff/private/local/test artifacts excluded. App Hosting configuration is intentionally absent until those concrete IDs and root settings are confirmed. The workflow's preflight rejects this unfinished setup before cloud authentication.

For schema changes, use expand/migrate/contract across reviewed releases. Preflight requires exact-commit migration approval and compatible schema validation. Never use `--force` or approve destructive schema changes automatically. Keep a verified backup and a tested restore plan; runtime rollback does not undo migrations.

## Release and recovery

Run full CI, review dev → main, approve the protected release environment, deploy only selected targets (SQL, Functions, App Hosting), and inspect Firebase deployment/rollout logs. Smoke checks exercise selected health endpoints, login and brand. SQL deployment includes backend DB connectivity health. A serious rollout/smoke failure must be resolved before the next merge. A failed workflow cannot become the next successful baseline.

A workflow_dispatch recovery conservatively selects all targets. Avoid out-of-band releases; if one occurs, perform explicit reviewed recovery and reverify the aggregate baseline. Roll back only to reviewed compatible app/function versions; never drop or blindly restore production data.

Live budgets, source freshness/error monitoring, alert recipients, retention/withdrawal/export policy and backup/restore verification are outstanding owner inputs. The checked-in workflow and preflight do not configure GitHub environment protection or cloud IAM on the owner's behalf.

References checked during implementation: [App Hosting runtimes](https://firebase.google.com/docs/app-hosting/frameworks-tooling), [Cloud Run function runtime support](https://docs.cloud.google.com/functions/docs/runtime-support), [SQL Connect emulator](https://firebase.google.com/docs/sql-connect/data-connect-emulator-suite), [SQL transactions](https://firebase.google.com/docs/sql-connect/mutations-guide), [Firebase session cookies](https://firebase.google.com/docs/auth/admin/manage-cookies).
