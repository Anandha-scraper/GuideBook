# Guidebook · Fieldnotes

Student development and mentoring for KSRCE CSE. A complete local demo uses deterministic synthetic data; the live backend is developed separately against isolated Firebase emulators.

## Run the evening demo

Use **Node 24.15.0** (`nvm use`; the version is already installed on the development laptop), then:

```sh
npm ci --no-audit
npm run dev
```

Open **http://127.0.0.1:3000**. Choose Student, Mentor or HoD. Google access, real workbooks and cloud resources are unnecessary for the demo. Session notes, goals and simulated imports survive reloads and reset when the server restarts or you switch identities. Use `127.0.0.1` consistently; local state-changing requests use a strict configured origin.

The interface uses the supplied SVGs, self-hosted Outfit / Manrope / IBM Plex Mono, the approved Fieldnotes palette, Chart.js with numeric alternatives, a contribution calendar, responsive tables/cards, bottom navigation and a focus-trapped mobile drawer. The local cohort includes 960 fictional students, 24 assigned mentees and 12 months of observations. Counts are calculated from fixtures and can differ from design mockups.

## Verify each phase

```sh
npm run lint
npm run typecheck
npm run test:unit
npm run test:integration
npm run test:emulators
npm run audit:production
npm run build
npm run test:e2e
# Or run the full gate:
npm run ci:check
```

`test:integration` exercises actual Next Route Handlers with local signed sessions. `test:emulators` builds Functions, starts Auth (9099), SQL Connect (9399, built-in PostgreSQL/PGlite 5544) and Functions (5001), seeds synthetic identities/records, runs real generated connector/session tests and stops the emulators. It explicitly targets **demo-guidebook** and loopback endpoints. Java 21+ is available on the laptop. Ensure those ports are free. No cloud credentials are required. Repeated fixture runs use upserts plus Auth reset; remove only this project's ignored `.local/dataconnect` directory for a full local database reset.

Playwright starts/stops its own local demo server unless one is already running. Browser traces and synthetic screenshots go to ignored `output/playwright/`; the HTML report is `playwright-report/`. Run `npx playwright install --with-deps chromium` on a fresh Linux environment. Tested widths are 360, 390, 430, 768, 1024, 1280 and 1440 px. Axe supplements keyboard, focus, overflow and numeric-data checks; it does not certify complete accessibility.

## Application and access

- `apps/web`: Next.js App Router, React, strict TypeScript, Tailwind, accessible Radix dialogs, TanStack Table, Lucide and Chart.js.
- `packages/shared`: validation, scoped permissions, metrics and streak rules.
- `dataconnect`: relational schema and server-only named connector operations.
- `packages/sql-admin`: generated server SDK. Client connector operations are deliberately denied. Regenerate with `npm run sql:generate`; never edit generated output by hand.
- `functions`: authorized read-only Sheets/GitHub adapters, bounded retry, scheduled/manual imports and atomic snapshot publication.

Students can see only their own record. Mentors can see only current assignments. HoD reads remain in their provisioned department; connection administration is a separate grant. Every server/API lookup resolves scope. Production identities come from Firebase-verified sessions and active UID-linked SQL records, never a role selector or email domain. Underlying connector operations deny direct client access. Demo authentication is disabled in production even if its flag is set.

Missing counts stay unknown, zero remains zero, and “Not assessed” stays distinct from “At risk”. L1–L4 is a source coding classification; overall development categories stay unassigned until official rules are approved. Verification and source freshness are separate. Current GitHub streak preserves yesterday when today is observed zero; unknown today is reported as uncertain. Calendar data is reported in Asia/Kolkata; unavailable and private activity are not fabricated.

## Local backend and later production

The real Firebase token/session exchange, SQL role resolution, scoped read repositories and relational import engine are implemented and emulator-tested. The live workspace displays only stored observations; it never substitutes demo fixtures. The richer Fieldnotes dashboards currently use the explicit demo adapter. Complete live dashboard composition and operational rollout require approved source fields/policies and real setup; they are not represented as production complete.

Copy `.env.example` to a local ignored file only when configuring real integration. Next.js reads app environment files from `apps/web/`; root environment variables may also be supplied by the shell. Confirm `FIREBASE_PROJECT_ID`, `SQL_CONNECT_SERVICE_ID`, `SQL_CONNECT_LOCATION`, `GUIDEBOOK_ORIGIN`, and public Firebase client configuration. Production requires HTTPS and a recent verified Google login. Do not copy private credentials into public variables or Git.

Real imported marks are read-only. App-owned reviews/goals, evidence access, exports, assessment rules, retention, withdrawal and sync policy need department approval. Real review writes and connection administration currently fail closed. Scheduled/manual source imports remain disabled unless `IMPORTS_ENABLED=true`, a source is explicitly approved in SQL, and owner-authorized `GUIDEBOOK_SOURCE_CONFIG` exists in Secret Manager. No Sheet writeback exists.

## Git and selective releases

Work on **dev**. Review **dev → main** PRs before merging. No production workflow runs on dev or a PR. The production orchestrator compares main with the last fully successful production workflow; failed or superseded releases cannot lose changes. Docs/tests select no cloud target; web selects App Hosting; Functions selects Functions; SQL/shared/root/unknown changes select all. Selected deployment order is SQL → Functions → App Hosting, followed by actual health checks.

Production release is blocked by default. Owner-approved configuration, migration review, protected `production` environment, OIDC/WIF, confirmed cloud IDs and budget are required. The checked-in SQL IDs are explicitly local only; App Hosting has not been provisioned. See [release setup](docs/RELEASE.md), [phase progress](docs/PROGRESS.md) and [demo walkthrough](docs/DEMO.md). Never enable independent App Hosting branch rollout alongside this orchestrator.

The supplied handoff and private setup remain ignored and are not public application assets. Only the provided vector brand files are included.
