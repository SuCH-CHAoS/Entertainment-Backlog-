# Changelog

## Unreleased — Phase 5 private library

- Added the owner-scoped manual catalog, personal notes, tags, ownership, ratings and progress for five media types. Search by title, genre, tags or credits. Filter by type, category or collection. Switch between list and grid and restore archived titles.
- Added multiple category assignments, type restrictions and independent collections. Removing a group preserves titles and notes.
- Applied the reviewed additive library migration to the approved development D1. Verified the isolation and cleanup of two temporary users.
- Changed the development and preview commands to require the connected D1 and R2. Added an owner-restricted Better Auth GitHub flow and configuration indicator, leaving email off. See the [verification report](docs/development/PHASE_5_REPORT.md).

## Unreleased — Cloud development setup

- Connected a dedicated Cloudflare D1 database and applied the Better Auth baseline without the offline inbox. Verified a private Standard R2 bucket and a live Better Auth database read.
- Added a cloud preview with its own keys and status checks. Kept offline tests isolated and disabled outbound email and cloud registration.
- Removed placeholder database identifiers. Wrangler now uses the binding name for its offline store. Previous emulator files remain on disk.

## Unreleased — Phase 4 public pages and test accounts

- Expanded the homepage, creator page, preview notices and dated status check. Linked public and account routes through shared navigation.
- Added opt-in local Better Auth registration, email codes, username or email login, recovery, logout and private profile editing.
- Generated the Drizzle account schema and first SQLite migration. Added local setup, encrypted test mail, form limits and isolated Worker integration tests.
- Kept real account activation, outbound email and cloud deployment disabled.

## Unreleased — Phase 3 visual foundation

- Added reusable action/form controls, category chips, media-card fallback, progress and empty/loading/error patterns, plus expanded visual tokens.
- Shared navigation/footer across pages; added native mobile disclosure and consistent focus treatment while retaining the public homepage's HTML/CSS-only rendering.
- Added a fictional development-only interface workshop with interactive validation examples; production page and data access are guarded.
- Improved generic error recovery, documented component APIs and added a production workshop-guard regression check.

## 0.1.0 — 2026-12-16

- Established requirements, architecture, design, security, database/provider designs, agent rules, roadmap, stack validation and two ADRs from the owner's master brief.
- Initialized a small SvelteKit 3/TypeScript/Vite application with the versioned Cloudflare adapter and local D1/Drizzle binding.
- Added a prerendered HTML/CSS development shell in the proposed entertainment-portal direction, generic error page, read-only database probe and API 404 handling.
- Added separate static/dynamic security headers, local integration/failure tests, environment examples and checks-only GitHub workflow.
- Retained later features and external activation as pending; no cloud deployment or production data changes.
