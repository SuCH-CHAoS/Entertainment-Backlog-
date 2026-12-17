# Phase 5 — Private library

17 December 2026 · Development Cloudflare account · Email disabled · No public deployment

**Confirmed** — The manual library works against the real development D1. The owner approved the additive migration and the temporary two-user isolation exercise. Both temporary users and their data were removed. **Pending validation** — GitHub owner sign-in still requires the OAuth app settings and a browser authorization.

## Scope inspected

Reviewed the [master brief](../requirements/MASTER_PROMPT.md), especially parts 7 and 9 and the phase 5 checklist, [functional requirements](../requirements/FUNCTIONAL_REQUIREMENTS.md), existing UI components, account routes, Better Auth settings, deployment configuration, database migrations, CI checks and Git exclusions. Confirmed the selected Wrangler identity, development database and private R2 binding. No production or unrelated project resources were changed.

## Documents updated

The [README](../../README.md), [setup guide](../../deployment/cloudflare/README.md), [roadmap](ROADMAP.md), [development report](DEVELOPMENT_REPORT.md), [cloud baseline](CLOUD_SETUP.md), [stack record](STACK_VALIDATION.md), [ADR 0004](../decisions/0004-private-library.md), requirements, architecture, schema, security, interface specification, agent entry point and changelog now describe the connected workflow and its limits.

## Technology and evidence

- The [D1 database API](https://developers.cloudflare.com/d1/worker-api/d1-database/) and [Drizzle batch API](https://orm.drizzle.team/docs/batch-api) support ordered batches. The store uses prepared values, revision guards and owner-scoped foreign keys. A JSON parameter supplies membership IDs to stay within [D1 statement limits](https://developers.cloudflare.com/d1/platform/limits/).
- [Better Auth GitHub](https://better-auth.com/docs/authentication/github) and [SvelteKit integration](https://better-auth.com/docs/integrations/svelte-kit) informed the provider mapping, callback and cookie handling. The Node-only test harness uses [Better Auth test utilities](https://better-auth.com/docs/plugins/test-utils). No test login endpoint ships in the Worker.
- [SvelteKit form actions](https://svelte.dev/docs/kit/form-actions) support the HTML forms and redirects. The store follows the [OWASP guidance on object access](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html) by checking the authenticated owner on each request. No new application dependency was added.

## Decisions and behavior

- All five media types work with title and type alone. Unknown release dates stay blank. Year and year-month precision are preserved. New manual records get distinct IDs, even with matching titles. External IDs have a separate table for phase 6.
- Hours for games, minutes for movies and season plus episode counts for series stay independent of completion and ownership. Ratings accept tenths from 0 to 10 or an empty value. Artwork is an optional HTTPS link opened by the user.
- Multiple manual categories can restrict media types. Collections support all five. Both have a name, color, icon, description and ordering. An archive keeps personal data and memberships. Removing a group requires confirmation and leaves titles intact.
- List and grid support normalized substring search, group and type filters, four sorts and 18 items per page. Notes are private and excluded from search. The preview limits groups to 128 and writes to 60 per minute per user.
- The owner selected GitHub sign-in with email off. The Worker restricts OAuth to the configured login and checks the verified session before granting library access. No external service was simulated.

## Implementation map

| Area                        | Main files                                                                                                                                                                                                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain and request handling | [Library rules](../../src/lib/core/library.ts), [verified actions](../../src/lib/server/library.ts), [auth form handling](../../src/lib/server/auth/forms.ts)                                                                                                                    |
| Persistence                 | [Drizzle schema](../../src/lib/server/infrastructure/database/library-schema.ts), [store](../../src/lib/server/infrastructure/database/library.ts), [migration](../../migrations/cloud/20261217120729_private_library.sql), [generation settings](../../drizzle.cloud.config.ts) |
| Interface                   | List, add and edit, organization and archive under `src/routes/(accounts)/library`, [styles](../../src/lib/styles/library.css), account pages, masthead, homepage, privacy, terms and status                                                                                     |
| Access                      | [Settings](../../src/lib/server/auth/settings.ts), [runtime](../../src/lib/server/auth/runtime.ts), [sign-in](../../src/routes/api/auth/github/+server.ts), [callback](../../src/routes/api/auth/callback/github/+server.ts), [response headers](../../src/hooks.server.ts)      |
| Operations and tests        | [Preview launcher](../../scripts/preview-cloud.mjs), [connection setup](../../scripts/connect-cloud.mjs), package scripts, CI, [unit tests](../../tests/unit/library.test.ts) and [cloud scenarios](../../tests/cloud/library-flow.mjs)                                          |

## Checks and fixes

- Reviewed and applied only `20261217120729_private_library.sql` against `media-library-dev`. Confirmed two total migrations and six new tables. The migration added no users, seed data, test inbox or provider records.
- Exercised the built Worker with two temporary Better Auth users against real D1. Confirmed signed-out redirect, foreign-origin rejection, invalid ratings, cross-user read and edit denial, type restrictions, multiple memberships, Unicode search, escaped notes, reordering, stale edit rejection, archive, restore and deletion with assignment-count checks. Confirmed personal fields and unaffected memberships survived.
- The scenario ran in steps on the same pair of users. Corrected the test's HTML response negotiation, refreshed a group revision after moving it, accepted valid text escaping and expected a missing-resource response for a foreign edit. The [live harness](../../tests/cloud/library.mjs) is excluded from CI and requires explicit approval for each future run.
- In Chromium the first mobile save failed. Same-origin referrers now preserve the browser's Origin header on private form posts. The application still rejects cross-origin writes. Retested a mobile invalid draft followed by a successful anime save and reopen, checks for retained season, progress and notes, and duplicate collection validation. List, grid, add and both organizer views fit 320, 375, 768 and 1280 CSS pixels. The profile opened successfully.
- Cleanup deleted only the two generated users and their test counters. A separate remote read returned zero temporary users, sessions, entries, media, memberships, group scopes, groups, external IDs and library counters. The foreign key check returned zero violations. D1, the Better Auth read and private R2 metadata check responded on the preview.
- Formatting and type checking passed with zero diagnostics. All 11 unit tests passed. Both migration metadata checks passed. Cloud schema generation reported no changes. The production build and Wrangler dry run passed with a compressed Worker size of 388.33 KiB. The local D1 integration suite was intentionally left unrun for this cloud-only request.
- Restarted with `npm run preview`. The real D1, Better Auth and R2 probes passed. Signed-out private routes redirected to login. Both OAuth endpoints returned private 404 responses while settings were empty. Email submissions remained disabled. The preview launcher rejected a local override. A check of 121 relative documentation links passed. A scan found no configured secret values in Git-visible files, Worker assets or the dry-run output.

## Risks and open questions

The checks cover the remote bindings from a loopback Worker. Deployed CPU limits, load, backup restoration, provider licensing, account recovery and a public security review remain open. Owner-scoped manual records have no automatic merge. Search needs measurements on larger libraries. Bulk selection, file uploads, external metadata, Smart Collections and sharing remain future work.

## Owner connection

The owner's GitHub OAuth client ID, secret and allowed login must be saved in the ignored Cloudflare settings. See [GitHub sign-in](../../deployment/cloudflare/README.md#github-sign-in) for the exact URLs. The settings were empty at verification time. No GitHub token exchange or owner session is claimed. Email remains off.

## Next milestone

Phase 6 starts with metadata provider contracts and IGDB terms review. Confirm the owner's actual connection before live provider work. Keep manual creation usable during provider outages and preserve personal fields and manual groups when linking a title.
