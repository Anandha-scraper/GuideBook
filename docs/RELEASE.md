# Controlled release setup

No cloud deployment or resource provisioning has been performed. The production workflow is deliberately blocked until owner-approved setup and readiness are recorded.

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
