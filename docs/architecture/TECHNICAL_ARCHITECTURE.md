# Technical architecture

Status: Confirmed stack and product boundaries from the owner; implementation design below is Proposed unless marked implemented in the development reports. The project implements phases 0–5 with [real development bindings](../development/CLOUD_SETUP.md). The [manual library](../development/PHASE_5_REPORT.md) uses server-rendered SvelteKit forms. Domain validation lives in `src/lib/core/library.ts`. `src/lib/server/library.ts` verifies the session for every request and creates an owner-scoped store. The Drizzle adapter applies revisions and composite owner keys in D1. Private R2 remains separate from manual artwork links.

## Dependency direction

`routes/components → application use cases → domain/contracts ← server adapters`

Domain values and use cases do not import SvelteKit, Cloudflare, Drizzle, provider SDKs or environment bindings. `src/lib/core` holds those values and small ports. `src/lib/server` holds repositories, authentication, providers, integration/import code and infrastructure. SvelteKit's server-only directory protects those modules from client imports. Routes validate transport input and compose adapters. Avoid a universal CRUD abstraction; use narrow repository operations that include the authenticated owner and preserve invariants.

```mermaid
flowchart LR
  Browser --> Assets[Workers Static Assets]
  Browser --> HTTP[SvelteKit HTTP boundary]
  HTTP --> Cases[Use cases and policy]
  Cases --> Ports[Domain contracts]
  Ports --> Repositories[Drizzle D1 repositories]
  Ports --> Providers[Metadata adapters]
  Ports --> Services[Auth / storage / email adapters]
  Jobs[Future Cron and Queue Worker] --> Cases
```

## Frontend and HTTP

Use SvelteKit 3, TypeScript, Vite and custom CSS. Public pages may be prerendered; private pages never prerender user data. The foundation homepage has no hydration requirement. Add client JavaScript only where interaction needs it. Future search uses one debounced, cancellable backend request. Progressive enhancement, semantic HTML, pagination and explicit loading/empty/error states take precedence over large client frameworks.

Implemented phase 3: shared header/footer and UI primitives under `src/lib/components`, with native mobile disclosure and tokens/shared CSS. The development-only `/design-system` route opts into client rendering when `dev` is true; its server load rejects production requests. The production homepage and error pages remain HTML/CSS without hydration. The workshop is a UI review fixture, not an authenticated app or persistence layer.

Workers Static Assets serves matching public assets first. Dynamic/API requests use the Worker. Unknown API paths return JSON 404, never an HTML fallback. Static `_headers` and Worker response headers are separate enforcement paths. Do not expose Worker bundles as static downloads. An opt-in loopback configuration enables the account forms and the private `/profile` route. The public homepage, terms and privacy pages are prerendered. `/about` reads optional public settings on the server. `/status` checks database reads, the Better Auth adapter and any configured R2 binding.

## Data and accounts

D1/SQLite is the initial durable database. Drizzle is used only inside database adapters; schema, migrations and queries remain dialect-specific. Stable internal IDs, external-ID mappings and field provenance separate media from providers. A library entry belongs to a user and references a title/edition context; personal ratings, notes, progress and ownership are separate from catalog metadata. Read [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) before adding tables.

The Worker calls Better Auth through SvelteKit form actions using the Drizzle SQLite adapter, username and email OTP plugins, and the SvelteKit cookie plugin. It exposes no general-purpose Better Auth HTTP handler. The CLI and runtime share schema options. The [local account decision](../decisions/0003-local-accounts.md) covers the test inbox and release constraints. Backend access checks must receive a validated session principal; random public IDs convey no authority. Private-by-default libraries, explicit grants, deny-on-block and revocation apply to all read/copy/write paths. No authentication is hand-written for the foundation. The Free CPU and D1 transaction compatibility gates remain open.

## Files, email and integrations

Future storage port: authorize upload intent, return a short-lived URL/object key/required headers, finalize inspection, resolve authorized download, delete an owned object. A URL alone is insufficient lifecycle state. R2 holds accepted uploads; externally supplied artwork remains external where terms permit. Quarantine before visibility; validate file content and resource consumption. Static GIF previews and original animations have distinct roles.

The development email adapter has an explicit off switch and an optional Resend API implementation restricted to the configured mailbox. Outbound delivery is off by owner choice. A general delivery service with retries remains future work. Templates cover verification, reset, invitations, sharing and security. No email is sent in tests.

Metadata, gaming integrations and import parsers are separate ports. Search normalization is not ownership synchronization. Imports preview and confirm before bounded durable jobs mutate entries. Steam credentials never enter the application; OpenID linking and game visibility are different concerns. See [PROVIDER_ARCHITECTURE.md](PROVIDER_ARCHITECTURE.md).

## Background processing

Future event records/outbox and idempotency keys protect jobs across retries. Cron dispatches due IDs in small pages; Queues processes manageable batches. Database job state survives the Free queue's short retention. Checkpoint before re-enqueue; retry transient failures with bounded backoff; surface terminal failures. Record source, previous/new values and entity version for undo. Manual edits invalidate conflicting undo or automation updates. Unknown release dates never imply unreleased. Personal progress and manual categories cannot be overwritten by metadata refresh.

Proposed phase-7 topology: one SvelteKit HTTP Worker and one dedicated background Worker under the same Cloudflare account. No separate deployment is built now. Image processing and large archive parsing require measurement and explicit limits; the Workers Free constraint is not solved simply by calling code a background job.

## Deployment and portability

Current foundation uses the versioned Wrangler adapter path described in STACK_VALIDATION. CI installs from lockfile, checks, tests, builds and performs a local dry run; it never deploys. Connecting Workers Builds to [the GitHub repository](https://github.com/SuCH-CHAoS/Entertainment-Backlog-) still requires owner authorization. The offline configuration contains no resource IDs. A separate ignored Wrangler configuration binds the verified development D1 and R2 resources. Real credentials remain outside source control. The site has no production URL.

A future Node adapter replaces only the composition/infrastructure boundary. Keep Web-standard request/response types at HTTP edges, injectable ports in use cases, and separate SQLite/PostgreSQL migrations. PostgreSQL is a portability target, not a second implemented database. Convert booleans/dates/JSON and concurrency semantics deliberately; test data transfer before a hosting change.

## Security and performance

Read [SECURITY.md](SECURITY.md). Authorization lives on the backend, including imports, jobs, files, copied entries and administration. Parameterized queries, input bounds, CSRF/origin controls, safe rendering and secret isolation are mandatory.

Performance design budgets (Proposed): no runtime JS on the initial shell; phase-3 public critical CSS <20 KB gzip and interactive app entry <100 KB gzip; system fonts initially; bounded images with explicit dimensions; paginated libraries and queries; no animation libraries or permanent effects. Measure actual bundle, cold request, query and Worker CPU costs before setting production targets. Telemetry must be aggregate and minimal; no hidden tracking. See [STACK_VALIDATION.md](../development/STACK_VALIDATION.md) for verified quotas and unresolved costs.
