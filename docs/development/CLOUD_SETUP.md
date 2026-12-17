# Cloud development report

**17 December 2026 · Before phase 5.** The owner approved a dedicated development database, the Better Auth migration and a private Standard R2 bucket after enabling the subscription. The owner paused email. There was no production deployment or change to a paid Workers plan.

## Verified connections

| Service       | Resource                                     | Evidence                                                                                                                                                                                              |
| ------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cloudflare D1 | `media-library-dev` bound as `DB`            | Started empty. Applied one migration. Confirmed five application tables, zero users and no local inbox. Both the Worker and a separate binding check reached the same database.                       |
| Better Auth   | Server instance using the Drizzle D1 adapter | The app successfully performed a read-only account lookup with a random ID. No user, sign-in or email was needed.                                                                                     |
| R2            | `media-library-dev-files` bound as `FILES`   | Standard storage, initially empty. Verified the public development URL was disabled and no custom domains were attached. A metadata lookup completed through the Worker without uploading any object. |
| Email         | Off                                          | Cloud account actions refuse requests before processing data. The optional Resend path was tested with an injected request function only. No outbound mail was sent.                                  |

Open [the connected preview](http://127.0.0.1:8788/status) while Wrangler is running. The app code runs on loopback. Phase 5 made the remote bindings the default for both development commands. See [reconnection steps](../../deployment/cloudflare/README.md).

## Scope and implementation

Reviewed the owner's brief, account runtime, Drizzle schema, migrations, Wrangler configuration, Git exclusions, current Cloudflare account resource list and official documentation. The [D1 guide](https://developers.cloudflare.com/d1/get-started/), [remote binding support](https://developers.cloudflare.com/workers/local-development/bindings-per-env/), [R2 binding guide](https://developers.cloudflare.com/r2/api/workers/workers-api-usage/) and [Better Auth Drizzle adapter](https://better-auth.com/docs/adapters/drizzle) cover the selected approach.

- Removed the placeholder D1 name and UUID from `wrangler.jsonc`. Offline Wrangler uses the binding name and its own database. Previous test files remain on disk. No local accounts were copied to Cloudflare.
- Added `scripts/connect-cloud.mjs`, npm commands and a [cloud migration](../../migrations/cloud/0000_accounts.sql). The generated configuration and independent authentication secret live in Git-ignored `.cloudflare/`. The GitHub workflow has no cloud secrets.
- Updated the server account settings, runtime, form checks, email adapter, cloud bindings, status page, account pages and privacy and terms notices. Added [configuration and migration tests](../../tests/unit/cloud-settings.test.ts).
- Updated the README, deployment notes, roadmap, architecture, security and database documentation. Phase 4's report preserves the previous offline baseline.

## Checks and limitations

- Applied the reviewed cloud migration to an isolated local database before running it remotely. Verified the cloud migration record, account schema and absence of `test_mail`. The two baselines have matching shared statements.
- Type checks, production build, Wrangler dry run, 7 unit tests and 11 local Worker integration tests passed. Generated output contained neither development secret. No cloud credentials are required by the automated tests.
- Chromium checked the cloud status and account pages at 320, 375 and 1280 CSS pixels. It observed no overflow, external browser requests or JavaScript errors. Signup, login, reset and verification forms stayed closed. A direct login submission returned 503.
- Wrangler initially required [Workers onboarding](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/). The first proxy read then encountered a TLS handshake error. A subsequent connection succeeded with normal TLS checks. Resolving environment values at request time also fixed a prerender build error.
- This validates reads and cloud configuration. Sign-in, password hashing under deployed Worker CPU limits, actual delivery and uploads still require separate testing. The owner's R2 subscription can incur [usage charges](https://developers.cloudflare.com/r2/pricing/). The setup did not access private billing details or verify the account's plan label. See [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/).

## Pending choices

No email provider was activated. [Resend's default sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) can reach the account owner's address without a purchased domain. Other recipients require a verified sender domain on Resend. [Brevo's free plan](https://help.brevo.com/hc/en-us/articles/8292912279954-Add-or-remove-emails-from-your-plan) allows up to 300 emails per day, with [temporary sender rewriting](https://help.brevo.com/hc/en-us/articles/14925263522578-Comply-with-Gmail-Yahoo-and-Microsoft-s-requirements-for-email-senders) for free addresses. It is an alternative for review. No switch was made.

The [phase 5 report](PHASE_5_REPORT.md) records the subsequent approved schema change, real D1 isolation checks and selection of GitHub OAuth. Future remote migrations still require approval.
