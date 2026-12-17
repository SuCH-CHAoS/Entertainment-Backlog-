# Security boundaries and implementation requirements

Status: Confirmed requirements; most controls below are Not yet implemented because their corresponding features do not exist. The [phase 5 private library](../development/PHASE_5_REPORT.md) requires verified Better Auth sessions and real cloud development bindings. Uploads, outbound email and metadata providers are disabled. The private development preview uses real Cloudflare bindings. This document is not a security certification.

## Private development library

Only the owner-approved GitHub OAuth app is supported for cloud sign-in while email is off. Better Auth handles the OAuth exchange and state, encrypts stored OAuth tokens and checks the session against D1. The provider mapping checks the configured GitHub login. The application requires a verified email on the session. Automatic account linking is disabled. Login configuration alone provides no evidence of a completed callback. Keep the workstation private and invalidate existing sessions when changing the allowed account.

Each library action checks the browser origin, verifies the session, limits the encoded body to 98,304 bytes and limits changes to 60 per minute per owner. The server ignores posted owner IDs. Cross-account IDs cannot select another owner's records. Private pages use no-store and same-origin referrers so native form submissions retain their Origin header. OAuth routes suppress referrers. Avoid recording callback query strings, library query text or form bodies in logs. Artwork and external links require HTTPS and load only through direct navigation.

Live integration tests require owner approval. The test utility runs in Node outside the served Worker. Cleanup targets only the generated email and user ID pairs and their counters. Do not mount test plugins in the application or put the live test in CI.

## Trust boundaries and threats

| Boundary                   | Threat                                                     | Required control and verification                                                                                 |
| -------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Browser → backend          | Spoofed owner, IDOR, CSRF, oversized input                 | Validate sessions/ownership on every operation; origin checks; bounded validated bodies; test two unrelated users |
| Shared library → viewer    | Hidden notes, stale grants, blocked viewer                 | Explicit field allowlist, deny-on-block, revocation at access and copy time, no private caching                   |
| Provider → catalog         | XSS, SSRF, malformed data, destructive refresh             | Normalize/validate data; text rendering; allowlisted HTTPS origins; timeouts; retain prior valid data             |
| Import → parser → database | ZIP bomb, traversal, XXE, CSV injection, duplicates        | Resource bounds, reject unsafe paths/entities/scripts; preview/confirm; idempotency; safe CSV export              |
| Browser → R2               | Unauthorized object writes, disguised content, quota abuse | Authorize intent, unpredictable scoped key, short expiry, quarantine, final content validation                    |
| Job → user data            | Duplicate effects, stale authorization, conflicting edits  | Scope by owner, durable idempotency, version checks, bounded retries and audited changes                          |
| Admin → backend            | Privilege escalation, mass data loss                       | Explicit admin policy, reauthentication, audit, destructive-action confirmation                                   |
| CI / logs / repository     | Leaked credentials or private data                         | Minimal permissions, no deployment secrets in CI, ignored local secrets/state, redacted errors                    |

## Authentication and authorization

Better Auth handles passwords, tokens, sessions and recovery. Do not implement substitutes. Configure trusted origins, secure HttpOnly cookies, appropriate SameSite policy, exact redirect destinations and server-enforced expiry. Test username normalization/collision, enumeration-resistant login/recovery responses, verification/reset token expiry and single use, session fixation, logout/revocation, remember-session behavior and concurrent signup failures. Benchmark the library's secure password hashing on the actual Workers plan. Never reduce hashing strength for CPU cost.

Rate-limit login, signup, reset, verification resend, discovery, import and upload authorization with shared durable limits suitable for Workers, not only process memory. Limits and retention require phase-specific acceptance tests. Authorization decisions must not trust public IDs, request-supplied owner IDs, client flags or old cookie-cached permissions. Private responses use `Cache-Control: no-store`; no shared cache keys containing unprotected personal output.

### Phase 4 local controls

- Account actions require an opted-in loopback origin, separate authentication and inbox keys, a same-origin POST and a URL-encoded body. The parser stops at 8 KiB and rejects duplicate fields or more than ten entries. Error responses can redisplay selected identifiers and names. Password and code fields stay empty.
- Better Auth requires email verification. Eight-digit codes use hashed storage, a ten-minute lifetime and a three-attempt setting. A separate encrypted local delivery store simulates mail. It prunes expired messages on the next delivery. The inbox command reads the latest 20 unexpired deliveries, which may include spent codes. Its temporary file contains readable codes. Delete it after use. Keep the local server and its files private.
- Profile reads and edits resolve the verified user from the session on the server. Only display name and biography can be changed. Cookies are HttpOnly and SameSite=Lax, with Secure enabled for HTTPS. The local HTTP test environment cannot establish production cookie behavior. Account responses request private, no-store caching and no indexing.
- A D1 upsert counts requests in 60-second windows shared by all users of the local test instance. The limits are 5 registrations, 10 logins, 8 verifications, 3 resends, 3 recovery requests, 8 reset submissions, 15 profile edits and 20 logouts per window. These shared limits suit a single developer. Before public use, design and load-test source and target limits that prevent unrelated users from exhausting each other's quota.

The [phase 4 report](../development/PHASE_4_REPORT.md) records a forced password-write failure and its effects. Review other partial writes, delivery failures, concurrent registration and account enumeration including response timing before deployment. Consult the [OWASP recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) for the live flow.

### Private cloud development

The [cloud preview](../../deployment/cloudflare/README.md) runs on loopback with remote data bindings. It uses a different cookie prefix and secret, enforces the configured origin, rejects local inbox settings and keeps account actions closed while email is off. The status route checks Better Auth with a fresh random ID and R2 with a metadata-only request for a random key. Neither check returns resource identifiers or records.

The owner paused email. The optional Resend adapter requires an explicit delivery setting and one permitted recipient. No public signup, automatic fallback to the local inbox or unauthenticated upload endpoint exists. Keep the two development secret files and the generated cloud configuration outside source control and browser access. Keep the bucket private. Review storage usage and potential charges before adding uploads.

## Data, files and external requests

Use prepared queries and allowlisted sort/filter operators. Validate lengths, counts, enum values, ID formats and pagination. User notes and provider descriptions are plain text initially; any future Markdown/HTML rendering needs a maintained sanitizer and tests. Do not use raw HTML rendering for untrusted strings.

Outbound requests have fixed provider origins, bounded redirects/timeouts/responses and no arbitrary URL fetch proxy. Block loopback/private/link-local destinations if a future custom URL fetch feature is approved; validate every redirect, including DNS behavior. External links allow safe HTTPS URLs, not script or file schemes.

Upload formats are JPEG/PNG/WebP/GIF; SVG is excluded. Treat reported MIME, size and filename as claims. Enforce actual file size, signature/decoder match, dimensions, frames and quota, including decompression costs. Presigned PUT authorizes temporary writes, not trustworthy files. CORS is exact-origin, quarantine is private, stale uploads are cleaned up. Preserve accepted GIF animation; serve static previews for reduced motion. Do not claim public-object revocation can retract a file already downloaded.

Import limits include compressed and expanded bytes, archive entries/nesting/path lengths, rows/cells/strings, parser time and cancellation. Disable XML external entities and DTDs. Do not execute formulas, scripts, HTML or imported links. Escape spreadsheet-formula prefixes on CSV exports. Never extract paths outside an allocated temporary area. Partial jobs must report recoverable outcomes, not silently lose records.

## Foundation controls and future gates

The foundation applies security headers to static assets through `_headers` and Worker responses through `src/hooks.server.ts`. Local integration tests verify both paths, including production CSP and cross-origin form rejection. The preview uses same-origin assets; the browser smoke check observed no third-party requests. Its health probe reports only success/unavailable without connection details or stack traces. Profile access is tested separately with signed-out requests, two owners and revoked and expired sessions.

Before a private feature ships: test unauthorized/no-session, wrong owner, revoked grant, block precedence, expired session, invalid input and replay cases. Before production: verify HTTPS/cookies/CSP against the deployed origin, logging redaction, rate limiting, backup/restore, incident response and resource budgets. Automatic CI is checks-only; production operations require owner authorization. Report vulnerabilities privately through an owner-supplied channel when available; no contact address has been invented. Rotate exposed secrets promptly, revoke impacted sessions and record incident scope.

Current guidance reviewed: [OWASP authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [Better Auth security](https://better-auth.com/docs/reference/security), and the storage/authentication sources in [STACK_VALIDATION.md](../development/STACK_VALIDATION.md). Revisit the relevant OWASP cheat sheets when implementing each attack surface.
