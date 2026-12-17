# Media Library

A free, private entertainment library for games, movies, anime, animated series and TV. Media Library is the working title.

The [Entertainment-Backlog- repository](https://github.com/SuCH-CHAoS/Entertainment-Backlog-) hosts the source code and [automated checks](https://github.com/SuCH-CHAoS/Entertainment-Backlog-/actions). The library itself runs in a private development preview.

**Phase 5 includes the manual catalog and private library.** Add a title, manage categories and collections, track ownership and progress, search, archive and restore. See the [phase 5 report](docs/development/PHASE_5_REPORT.md) for what was tested. Email is off by owner choice. Automatic metadata, imports, file uploads, sharing and public deployment are future work.

## How sign-in works

Better Auth manages accounts, creates sessions and stores them in Cloudflare D1. With email off, the planned **Continue with GitHub** button lets GitHub verify the owner's identity through OAuth. Better Auth then signs the owner into Media Library. The OAuth app needs its own client ID and secret. Pushing code to this repository uses Git credentials and works independently.

## Open the connected preview

Use Node 22.19 or later and the locked dependencies. CI targets Node 24. In PowerShell, use `npm.cmd` if script policy blocks `npm.ps1`. On a new workstation, install with `npm ci` and follow the [Cloudflare setup guide](deployment/cloudflare/README.md) to connect the authorized resources.

```sh
npm run dev
```

This builds the Worker and runs it at [127.0.0.1:8788](http://127.0.0.1:8788) with **real Cloudflare D1 and private R2 bindings**. Changes persist remotely. Use `npm run preview` to run a previous build. Both commands require the connected environment. Neither deploys the site.

1. Check [service status](http://127.0.0.1:8788/status) for a D1 read, Better Auth lookup and R2 response. The GitHub indicator only checks configuration.
2. Follow [GitHub OAuth setup](deployment/cloudflare/README.md#github-sign-in) to set the owner login, client ID and secret in the ignored `.cloudflare/.dev.vars`. A GitHub connection for repository access does not supply these values.
3. [Log in](http://127.0.0.1:8788/login) with the configured GitHub account and open [My library](http://127.0.0.1:8788/library). Choose **Add title**, select a type and enter a title. Other fields are optional. Manage categories and collections from the library navigation.

The [phase 4 report](docs/development/PHASE_4_REPORT.md) documents the isolated test harness. The regular preview has no fallback to test accounts, a local data store or a simulated inbox. The [component guide](docs/design/COMPONENT_GUIDE.md) covers the shared controls.

## Validation commands

| Command                     | Purpose                                                                                              |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `npm run check`             | Generate Worker binding types, synchronize Kit, run strict Svelte/TypeScript checks                  |
| `npm run lint`              | Prettier formatting validation (not ESLint)                                                          |
| `npm test`                  | Readiness, account configuration, library validation and identity tests                              |
| `npm run build`             | Production SvelteKit build and Cloudflare adapter output                                             |
| `npm run build:cloudflare`  | Wrangler deployment dry-run; uploads nothing                                                         |
| `npm run test:integration`  | Run the built Worker locally and check assets, headers, routing and account flows on isolated D1     |
| `npm run db:probe:local`    | Explicitly local D1 read-only SQL probe                                                              |
| `npm run auth:schema`       | Regenerate the Better Auth Drizzle schema with the pinned CLI. Review changes before generating SQL. |
| `npm run db:generate`       | Generate SQLite migrations from the current schema                                                   |
| `npm run db:cloud:check`    | Check metadata for the cloud library migrations without touching D1                                  |
| `npm run db:cloud:generate` | Generate a library SQL migration for review. Never applies migrations.                               |
| `npm run db:check`          | Check migration metadata                                                                             |
| `npm run db:migrate:local`  | Apply reviewed migrations locally only, when present                                                 |
| `npm run format`            | Format project files, preserving the verbatim master brief                                           |

Run the build before the dry run, integration suite or Worker preview. The [GitHub workflow](.github/workflows/ci.yml) performs checks only and has no deployment credentials.

Worker types deliberately omit the generated main-module import with `--include-main-module=false`, so strict source checks also work after a build. See STACK_VALIDATION for the failure this prevents and the conditions for revisiting it.

## Documentation map

| Document                                                                                                                 | Purpose                                                                    |
| ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| [Master brief](docs/requirements/MASTER_PROMPT.md)                                                                       | Preserved original requirements                                            |
| [FUNCTIONAL_REQUIREMENTS](docs/requirements/FUNCTIONAL_REQUIREMENTS.md)                                                  | Traceable planned features, workflows, permissions and acceptance cases    |
| [TECHNICAL_ARCHITECTURE](docs/architecture/TECHNICAL_ARCHITECTURE.md)                                                    | Frontend/backend, ports, services, deployment and portability              |
| [UI_UX_SPECIFICATION](docs/design/UI_UX_SPECIFICATION.md)                                                                | 2000s identity, pages, components, accessibility and responsive behavior   |
| [DATABASE_SCHEMA](docs/architecture/DATABASE_SCHEMA.md)                                                                  | Proposed entities, ownership, keys, indexes and migration strategy         |
| [PROVIDER_ARCHITECTURE](docs/architecture/PROVIDER_ARCHITECTURE.md)                                                      | Provider capabilities, licensing gates, normalization and failure behavior |
| [SECURITY](docs/architecture/SECURITY.md)                                                                                | Trust boundaries, controls and feature security gates                      |
| [AI_AGENT_RULES](AI_AGENT_RULES.md) / [AGENTS](AGENTS.md)                                                                | Development constitution and agent entry point                             |
| [CODING_STANDARDS](docs/development/CODING_STANDARDS.md)                                                                 | Code, dependencies, tests and maintenance                                  |
| [STACK_VALIDATION](docs/development/STACK_VALIDATION.md)                                                                 | Dated official evidence, package selection and free-tier constraints       |
| [ROADMAP](docs/development/ROADMAP.md)                                                                                   | All phases and unresolved decisions                                        |
| [REFERENCE_REVIEW](docs/development/REFERENCE_REVIEW.md)                                                                 | Workspace/tool inspection and read-only CHAOS-OS reference                 |
| [DEVELOPMENT_REPORT](docs/development/DEVELOPMENT_REPORT.md)                                                             | Actual implementation and verification outcomes                            |
| [ADR 0001](docs/decisions/0001-cloudflare-foundation.md) / [ADR 0002](docs/decisions/0002-domain-and-data-boundaries.md) | Initial deployment and domain/data decisions                               |

See [ADR 0003](docs/decisions/0003-local-accounts.md) for the local account and email decisions.

## Configuration and deployment boundaries

`.env.example` lists the optional settings. For optional creator content, put the `PUBLIC_CREATOR_*` and `PUBLIC_BUY_ME_A_COFFEE_URL` values in `.cloudflare/.dev.vars` and restart the server. Links must be HTTPS without embedded credentials. The optional portrait is a root-relative local JPG, PNG or WebP under `static/`. Unset values stay out of the page. Store secrets separately from public settings. No external metadata requests, tracking or email are active.

The selected adapter is **8.0.4**, intentionally using the versioned Wrangler configuration path; the current adapter documentation also describes a newer configuration generation. Do not mix those examples. TypeScript 6.0.3 satisfies the declared peers; the inspected latest 7.0.2 does not. See STACK_VALIDATION and the lockfile. A narrowly scoped esbuild override addresses Drizzle Kit's transitive development-server advisory; retain it only while needed and verify schema tooling after changes.

Future production setup uses Workers Builds connected to GitHub. See [Cloudflare setup notes](deployment/cloudflare/README.md). Production deployment, resource activation, remote migrations and paid infrastructure require explicit owner approval. Never deploy either development configuration. Better Auth/Workers Free CPU feasibility, provider data-use permissions, R2 billing and image/import resource budgets remain open.

See [ADR 0004](docs/decisions/0004-private-library.md) for the private catalog and account boundary. Phase 6 starts with provider contracts, terms review and owner-supplied connections.
