## Project Configuration

- **Language**: TypeScript
- **Package Manager**: npm
- **Add-ons**: none

---

# Agent entry point

Read [AI_AGENT_RULES.md](AI_AGENT_RULES.md), [README.md](README.md), and [ROADMAP.md](docs/development/ROADMAP.md) before changes. Read the relevant requirements, architecture, design, database, provider, security and coding documents linked by the README. The owner's [master brief](docs/requirements/MASTER_PROMPT.md) is the source specification; do not silently drop requirements.

This repository includes the [phase 5 private library](docs/development/PHASE_5_REPORT.md). Use the [connected preview](deployment/cloudflare/README.md) with the owner’s Cloudflare D1 and R2. The owner selected GitHub OAuth and paused email. Ask for missing account connections and keep credentials out of chat. Never substitute emulated services for owner workflows. Read the phase reports for verified scope. Never expose the local inbox or enable test bindings on a public origin. Inspect current files and Git status first; preserve unrelated work. Keep business logic independent of SvelteKit, Cloudflare and providers. Server adapters belong under `src/lib/server`, which SvelteKit protects from client imports. Use the existing components and COMPONENT_GUIDE for UI changes; `/design-system` is a development-only workshop, not a product route.

Use the locked package versions and the version-specific adapter documentation in STACK_VALIDATION. Run `npm run check`, `npm run lint`, `npm test`, `npm run build`, and `npm run build:cloudflare` for foundation changes. The isolated CI command `npm run test:integration` starts an emulator. Respect the owner’s cloud-only workflow. Live tests that create temporary accounts need specific authorization and verified cleanup. Never report unrun checks as passed.

No production deployment, remote migration, destructive action, paid infrastructure, or major stack/provider replacement without explicit owner approval. Do not put credentials, user data or local database state in source control. No hand-written authentication, unauthorized scraping, fake integrations or security bypasses.
