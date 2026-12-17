# Implementation roadmap

The owner's stages are preserved. **Confirmed** means required/validated; it does not mean implemented. See DEVELOPMENT_REPORT for actual checks.

| Phase | Deliverable                                                                                                                                             | State / exit criteria                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 0     | Inspect workspace and tools; validate official stack docs; reference review                                                                             | Completed inspection/research; cloud feasibility questions tracked                                  |
| 1     | Requirements, architecture, design, rules, database, providers, security, standards and ADRs                                                            | Documentation baseline created; pending decisions explicitly listed                                 |
| 2     | SvelteKit/TS/Vite, adapter, local D1/Drizzle, env, GitHub checks, minimal shell                                                                         | Completed local foundation; actual results in initial report; no remote deployment                  |
| 3     | Design tokens, typography, navigation, responsive components, loading/error states                                                                      | Implemented and locally reviewed; see PHASE_3_REPORT for checks and accessibility limits            |
| 4     | All public routes, Better Auth, username profiles, login/signup/recovery/verification                                                                   | Implemented for local tests. Live email, policy review and Workers CPU remain open                  |
| 5     | Media catalog, manual creation, personal entries, categories/collections, notes/ratings/progress                                                        | Implemented on development D1. Isolation and data preservation passed. Owner OAuth pending.         |
| 6     | Provider contracts then IGDB, Steam catalog, TMDB and approved extras                                                                                   | Not yet implemented; terms review/credentials, failure/cancellation/attribution tests               |
| 7     | Release detection/transitions, refresh, history/undo, Smart Collections, notifications                                                                  | Not yet implemented; idempotency, conflicting edits, unknown/delayed/cancelled date tests           |
| 8     | CSV → JSON → Markdown → Notion ZIP → Obsidian ZIP → Playnite → XLSX/HTML/XML and other approved formats                                                 | Not yet implemented; safe parsing, mappings, preview/confirmation, retries and malformed-file tests |
| 9     | R2 avatars/custom art, GIF previews, Steam linking, Playnite and approved launcher integrations                                                         | Not yet implemented; billing decision, upload quarantine/content limits and account-linking tests   |
| 10    | Discovery by existing public IDs, public profiles, sharing/copying, friendships, block/report                                                           | Not yet implemented; grant/revoke/block checks on every backend path                                |
| 11    | Owner Control Desk, dashboard customization, backup/restore, performance settings, calendar, WHAT'S NEXT?!, feedback, actual status, optional donations | Not yet implemented; preserve all required additional features                                      |

## Immediate next milestone

The [phase 5 report](PHASE_5_REPORT.md) records the approved remote migration and successful private library checks. The remaining account step is [owner GitHub sign-in](../../deployment/cloudflare/README.md#github-sign-in). Keep outbound email off and use the real remote bindings. No public deployment has been approved.

Phase 6 begins with provider contracts and terms review, starting with IGDB. Obtain authorized connections from the owner before live requests. Preserve private manual records, personal notes, categories and progress during linking. The [phase 4 report](PHASE_4_REPORT.md) tracks separate release gates for password accounts.

## Decision and information register

| ID   | Topic                                                                                   | State / when needed                                                                                   |
| ---- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| O-01 | Better Auth secure hashing on Workers Free; D1 multi-operation integrity                | Pending validation before phase 4 production; owner choice only if a runtime/cost change is necessary |
| O-02 | Latest adapter/config generation migration                                              | Pinned Wrangler-compatible release now; reassess before cloud deployment                              |
| O-03 | R2 subscription, overage exposure, GIF validation CPU                                   | Development bucket active. Review upload quotas and cost before phase 9.                              |
| O-04 | Provider licensing/cache/artwork/export rights with donations                           | Pending per provider before phase 6; anime providers remain unapproved                                |
| O-05 | Category multiplicity and automation destination semantics                              | Multiple categories and 0–10 ratings approved. Automation behavior remains for phase 7.               |
| O-06 | Final name/domain/logo; creator name/biography/image, website and Buy Me a Coffee links | Owner information eventually needed; blank optional config now                                        |
| O-07 | GitHub remote, Cloudflare account/resources, deployment authorization                   | GitHub repository connected. Development D1 and R2 active. OAuth setup and deployment are separate.   |
| O-08 | Resend key and verified sender domain, provider keys                                    | Email paused by owner. Keep future credentials in secure bindings.                                    |
| O-09 | Privacy/terms text, retention/deletion policy, report process/admin identity            | Needed before accepting real user accounts; no invented legal policy                                  |
| O-10 | Queue consumer account CPU behavior, job volume, import/GIF workloads                   | Benchmark before phase 7/8/9 sizing                                                                   |

Explicit initial exclusions: arbitrary user-defined metadata fields, localization/multiple languages, offline operation. PWA installation is optional future work. No premium functionality at any phase.
