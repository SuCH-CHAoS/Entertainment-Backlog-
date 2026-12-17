# AI agent development and security constitution

Status: Confirmed owner requirements. Established 2026-12-16 from the master brief. Agents implement the owner's product; they do not become its product owner.

## Product invariants

- Free for everyone, with no subscriptions, paywalls, premium plans or donor privileges. Buy Me a Coffee is optional only.
- Browser-first, responsive, lightweight, usable on older hardware, internet required initially. Installation is never required.
- Preserve the 2003–2006 entertainment and gaming identity. No desktop clone, generic SaaS template, heavy effects or continuous animation.
- Support games, movies, anime, animated series and TV series; animation is not synonymous with anime.
- Respect personal categories, progress, notes, ratings, ownership and privacy. Libraries default to private. Provider metadata never owns the user's organization.
- Provider and hosting independence through small ports and adapters; retain SvelteKit, TypeScript, Vite, custom CSS, Workers Static Assets, D1, Drizzle, Better Auth, R2, Queues, Cron, Resend, GitHub and Workers Builds unless an approved decision changes them.

## Before changing code

Inspect the repository, documentation, dependencies, configuration and working tree. Identify affected components, acceptance criteria, security and performance implications. Prepare a focused plan. Consult current official documentation for changing APIs, limits and security guidance; record sources and uncertainties. Preserve existing work and the reference CHAOS-OS repository.

## Implementation discipline

Understand first, plan second, implement third. Complete and test one stage at a time. Avoid speculative integrations, duplicated logic, unnecessary abstractions, unrelated refactors and unrequested rewrites. Reuse working components. Validate dependency engines, peers, size and security before adding them; commit the lockfile. Do not invent API capabilities, package features, provider permissions, creator biography, domain or donation links. Keep all pending configuration explicit.

Maintain requirements, ADRs, roadmap and changelog with changes. Use four evidence labels: **Confirmed** (owner requirement or cited fact), **Proposed** (design awaiting validation/review), **Pending validation** (evidence missing), **Not yet implemented** (no working feature). Confirmed requirements do not imply implemented features. Distinguish local tests, cloud benchmarks and production operation.

## Mandatory security boundaries

Use maintained Better Auth for authentication. Never store plaintext passwords or weaken password hashing to fit a free CPU allowance. Keep secrets server-side in local ignored files or secure platform bindings. Never log passwords, tokens, private notes or signed upload URLs. Treat exposed secrets as compromised and recommend immediate rotation.

Verify authentication and ownership on every protected backend operation; frontend visibility is not authorization. Public IDs are not credentials. Apply block, sharing and revocation rules on the server. Validate input, use prepared SQL, safe output encoding, CSRF/origin protection, restricted CORS, security headers, secure session cookies and endpoint limits. Protect against XSS, SQL injection, SSRF, path traversal and resource exhaustion. Audit administrative actions and external-account linking.

Treat imported files, provider text, HTML and uploads as untrusted data. Do not execute imports. Bound bytes, archive expansion, entries, depth, frames, dimensions and parsing time; prohibit external XML entities and unsafe paths. Quarantine uploads until validated. Private storage must remain private.

## Verification

Run relevant type, static-analysis, unit, integration and build checks. Use failure cases, authorization-boundary cases, provider timeouts, malformed imports and automation transitions as those features arrive. Test the actual Workers output locally. Never ignore failed builds, invent test results, disable checks to make builds pass or claim placeholders are complete functionality. Local emulation is not a cloud CPU or load test. Record failures and limitations honestly.

## Owner approval boundaries

Explicit approval is required for destructive migrations, production database resets, production deployment, permanent user-data deletion, bulk destructive changes, hosting/database/authentication replacement, major provider replacement, paid infrastructure and removal of major functionality. Routine reversible local work within the requested phase is authorized. Prepare concrete reviewable work before requesting approval. Do not continuously ask questions already answered by the brief; keep optional branding and credentials configurable until needed.

## Completion reports

Report inspected scope, documents, validated technology, decisions, changed files, actual checks, unresolved questions, owner information needed and the next milestone. Never present unverified external integrations or operational security as complete. No hidden tracking, unauthorized scraping or automatic copying of another user's private data.
