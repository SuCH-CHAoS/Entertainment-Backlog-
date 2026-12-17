# ADR 0001: Cloudflare static-first foundation

Date: 2026-12-16. Status: Accepted for the owner's authorized local foundation; production activation remains pending owner approval.

## Problem

Establish the selected Cloudflare stack without committing the project to paid services or coupling media/library logic to hosting. Workers Free has tight CPU budgets and public pages need little runtime computation.

## Options

1. Workers Static Assets + SvelteKit Cloudflare adapter + D1/Drizzle (selected stack).
2. Pages-specific deployment (different deployment path, unnecessary).
3. Node/PostgreSQL now (changes initial host/database without demonstrated need).
4. A static-only application (cannot meet later multi-user/security requirements).

## Decision

Use option 1 with prerendered public content and a minimal dynamic database probe. Keep Cloudflare imports in server composition/adapters. Generate only the configuration and schemas required by implemented functionality. Defer product tables until their feature and auth schema are ready. Keep a separate PostgreSQL migration location documenting portability work, without pretending to support a second database.

Use pinned SvelteKit 3.5.3, adapter-cloudflare 8.0.4 and Wrangler 4.174.0, following the adapter's official versioned documentation. Latest adapter 10 introduces a different Cloudflare configuration generation with RC tooling dependencies; avoid mixing its instructions with the selected adapter. Use TypeScript 6.0.3 because registry latest 7.0.2 does not satisfy Kit's declared peers. Package evidence is in STACK_VALIDATION.

CI runs checks and local dry runs only. No account/resources, remote migrations, deployed URL, GitHub remote or deployment secret is created here. Future Workers Builds connection is retained as the chosen deployment workflow.

## Consequences

Public requests can avoid Worker execution; static and dynamic security headers must be verified separately. Local builds cannot prove production CPU feasibility. Better Auth hashing, large imports, GIF processing and account-level quotas remain release gates. If they fail, present the smallest viable change for owner review rather than silently changing the selected stack or security. A package upgrade requires deliberate config/behavior validation.
