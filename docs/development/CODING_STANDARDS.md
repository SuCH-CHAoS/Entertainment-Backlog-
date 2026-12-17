# Coding and maintenance standards

Status: Confirmed baseline for the foundation; expand with actual feature needs.

Use strict TypeScript and small cohesive modules. Prefer explicit domain types, discriminated unions and Web-standard interfaces. Do not use `any` to bypass type errors. Validate untrusted data at boundaries before treating it as typed. Return explicit failure states; do not swallow errors into success. Keep provider IDs separate from internal IDs and timestamps/date precision explicit.

SvelteKit 3 configuration belongs in Vite. Server implementations belong under `src/lib/server`; domain and use cases cannot import them. Use semantic HTML, real labels/links/buttons, visible focus, plain CSS tokens and Svelte's safe text interpolation. Do not add a CSS framework, icon pack, animation library or runtime font downloader for a small need. Never import secrets into UI modules.

Prettier handles consistent formatting; `svelte-check` and TypeScript provide compiler/static diagnostics. The foundation's `lint` is explicitly formatting validation, not a claim that ESLint is installed. Add semantic lint rules only with a demonstrated need. Keep dependency versions exact and lockfile committed; use `npm ci` in CI. Check published engines/peers, advisories and bundle impact; no `--force` or `--legacy-peer-deps` to hide incompatibility. No paid dependency/service without approval.

Tests should verify observable behavior and failure boundaries, not mirror implementation. Use Node's built-in runner for framework-independent TypeScript code, and integration smoke tests against a local Wrangler Worker for routing, headers and the D1 probe. No extra unit framework is needed for this slice. Future tests include cross-user authorization, timeouts, malformed imports, duplicate jobs, manual-change preservation and undo conflicts. Provider/network tests use controlled fixtures; no real emails, credentials or account changes in CI.

Run relevant scripts listed in README after changes. Builds must include the Cloudflare adapter output and Wrangler dry-run. A local integration test does not validate Cloudflare billing, global deployment, CPU quota, provider permissions or security of unfinished features. Record exact outcomes and outstanding risks in the development report.

Schema changes require reviewed forward migrations and fresh/existing-database tests. Never push schema changes directly into production. Keep dialect migration trees distinct. D1 constraints/batches and PostgreSQL transactions have different semantics; avoid claiming portability from similar SQL syntax.

Use descriptive names and comments explaining invariants, not restating code. Document changes in CHANGELOG and roadmap, add ADRs for significant decisions, and retain master-brief traceability. Keep commits focused when commits are requested; do not invent a remote or publish work automatically.
