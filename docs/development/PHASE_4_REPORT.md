# Phase 4 — Public pages and local test accounts

**2026-12-17 · Implemented and tested locally.** [Run the account walkthrough](../../README.md#try-a-local-account) with fictional data. No production deployment, remote migration, provider activation, billing change or real message delivery took place.

## 1. Inspected scope

Reviewed the [owner brief](../requirements/MASTER_PROMPT.md), especially public routes, authentication, user IDs, profile storage and the phase boundaries. Checked the repository rules, current routes, shared controls, server hooks, Drizzle probe, Worker configuration, CI, earlier reports and package lock. The phase 3 workshop remains development-only.

## 2. Documentation

Added [ADR 0003](../decisions/0003-local-accounts.md), this report and setup instructions. Updated the requirements, UI specification, technical architecture, data model, security notes, technology validation, deployment notes, roadmap, changelog and agent entry point. The earlier reports remain historical records.

## 3. Technology validated

Better Auth and its Drizzle adapter are both pinned to 1.7.30. The same-version CLI generated the SQLite account schema using the actual username and email-code plugins. SvelteKit server actions and Better Auth's cookie integration ran against the built Cloudflare Worker and local D1. See the [dated sources and CPU limits](STACK_VALIDATION.md#phase-4-follow-up-on-2026-12-17).

## 4. Decisions and behavior

- The landing page covers the five media types, planned features, registration and creator link. The About page keeps unsupplied creator details and optional links hidden. Privacy and terms describe this preview. Status timestamps a D1 read and makes no wider availability claim.
- Registration takes a unique username, display name, fictional email and confirmed password. Email verification precedes login. Sign in with email or username, choose whether to remember the session, update the private display name and biography, log out or request recovery. The initial avatar is a monogram. Uploads and public discovery belong to later phases.
- The local environment requires explicit opt-in, a loopback host and two independent secrets. Better Auth handles credentials, codes and sessions. The local delivery adapter encrypts test messages. Only the local inbox command creates a readable snapshot. Delete that file after use. The [security notes](../architecture/SECURITY.md#phase-4-local-controls) give the validation and rate limits.
- A server-generated public UUID is separate from the internal owner ID. A profile edit only accepts the name and biography of the verified session owner. Forms work without browser JavaScript.

## 5. Main files

| Area          | Paths                                                                                                                              |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Public site   | `src/routes/+page.svelte`, `about/`, `privacy/`, `terms/`, `status/` and shared layout components                                  |
| Accounts      | `src/routes/(accounts)/`, `src/lib/components/accounts/`, `src/lib/server/auth/` and `src/hooks.server.ts`                         |
| Persistence   | `src/lib/server/infrastructure/database/{auth-schema,schema}.ts`, `migrations/sqlite/0000_local_accounts.sql` and Drizzle metadata |
| Local tooling | `scripts/`, `.env.example`, `vite.config.ts`, `package.json` and `package-lock.json`                                               |
| Verification  | `tests/integration/worker.test.mjs` and `.github/workflows/ci.yml`                                                                 |

## 6. Verification

| Check                     | Local evidence                                                                                                                                                                                                                                                                                                                         |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Installation and types    | A separate copy without local keys passed `npm ci`, `npm run check` with zero errors and warnings, and the production build. The project also passed `npm run lint`. The local npm audit reported zero known vulnerabilities.                                                                                                          |
| Schema                    | Generated the Better Auth schema, reviewed the migration and applied six tables to local D1. A second setup preserved the keys and found no pending migrations. `npm run db:check` passed and `npm run db:generate` found no differences.                                                                                              |
| Tests                     | All 3 unit tests and 11 integration tests passed. The separate checkout without keys also passed the full Worker suite. The suite uses disposable D1 state and random test secrets.                                                                                                                                                    |
| Worker                    | Built with SvelteKit and the Cloudflare adapter. Wrangler's deployment dry run reported 53 assets and a 369.59 KiB compressed Worker without uploading. Neither local key value appeared in the generated Cloudflare output or the dry run files.                                                                                      |
| Accounts disabled         | The public pages loaded. Account actions refused submissions, the profile redirected to login and the unrestricted Better Auth endpoint was absent.                                                                                                                                                                                    |
| Registration and sessions | Tested cross-origin and oversized forms, invalid addresses, password mismatch without password echo, username collision, unverified login, resend rotation, expired and replayed codes, both login methods, cookie persistence, session expiry and logout.                                                                             |
| Ownership                 | Two verified users retained separate profiles despite forged owner identifiers. Checked HTML escaping, private caching and denial of anonymous edits.                                                                                                                                                                                  |
| Recovery                  | Known and unknown addresses received the same status and notice. Two concurrent submissions of one code produced one success. The old password and session stopped working. The local recovery limit returned 429.                                                                                                                     |
| Browser                   | Chromium checked the built Worker and Vite across all nine public routes at 320, 375, 640, 768, 901 and 1280 CSS pixels. Each had one main heading, no horizontal overflow and no script elements in the built preview. Verified the full account flow at 375 pixels. No third-party requests or browser console errors were observed. |

**Interrupted reset.** A temporary trigger in the disposable test database rejected the password update. The Worker returned a generic 503, consumed the code and revoked the active session. The previous password still worked. The page advises requesting a new code. This demonstrates one specific partial failure. Other multi-write operations need separate fault tests.

**Development fixes.** A duplicate SvelteKit module in Vite development caused a redirect to surface as a 500. Keeping the framework out of SSR dependency prebundling restored the login redirect. Giving the schema CLI its own TypeScript configuration resolved its framework alias error. Optional environment fields also compile when local keys are absent.

## 7. Pending validation

- Five local Node 26.15.0 samples of Better Auth's default scrypt hash used a median of 125 ms of process CPU. [Workers Free allows 10 ms of CPU per HTTP request](https://developers.cloudflare.com/workers/platform/limits/). These measurements come from different environments. Measure full signup, login and reset requests on the intended plan before activating accounts. Keep hash strength unchanged. If the measured cost exceeds the budget, review the smallest viable compute change with the owner before proceeding.
- Live email delivery, HTTPS cookies, per-source and per-account rate limits, delivery failures, recovery timing, further D1 failure cases and production privacy and terms review remain open. Local browser tests do not establish device performance, screen reader compatibility or deployment readiness. Hosted CI has not run.

## 8. Owner information

Creator name, biography, optional image and actual site and donation URLs can be supplied later. Final branding, domain, approved cloud environment and a verified sender are needed before launch. Use secure platform configuration for credentials. No secrets are needed for the local walkthrough.

## 9. Next milestone

[Phase 5](ROADMAP.md) covers the manual catalog and private library for all five media types, custom categories, collections, notes, ratings, progress and initial search. Verify ownership with two users and preserve manually entered data. Resolve the category assignment model before committing its schema.
