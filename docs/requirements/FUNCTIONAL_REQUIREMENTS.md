# Functional requirements

Status: **Confirmed** owner requirements except explicit **Proposed** decisions. See the [phase 4 report](../development/PHASE_4_REPORT.md) for progress on F-03, F-04, F-06–08 and F-44. See the [phase 5 report](../development/PHASE_5_REPORT.md) for the private manual portions of F-03 and F-09–14. Other planned features remain **Not yet implemented** unless covered by a milestone report. External capability/permission questions are **Pending validation**. Source: [MASTER_PROMPT.md](MASTER_PROMPT.md), preserved verbatim.

## Product and access

| ID   | Requirement and acceptance criteria                                                                                                                                                                                                                               |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-01 | Free community application for games, movies, anime, animated series and TV. No subscription, paywall or donor privilege. Optional donations never change functionality.                                                                                          |
| F-02 | Responsive browser access on Windows/Mac/Linux, Android/iPhone/tablet; no required installation, internet required initially. Old hardware remains a target.                                                                                                      |
| F-03 | Individual accounts with unique username, non-sequential unique public ID, display name, avatar, optional biography, private-by-default library, categories/collections/settings. Duplicate usernames/IDs rejected without cross-account disclosure.              |
| F-04 | Login by email or username, password, remember session, recovery; signup display name/email/password confirmation/validation and verification where configured. Better Auth handles auth; private backend operations reject missing/expired/other-owner sessions. |
| F-05 | Discover by username, partial username and exact public ID only according to discoverability. Public IDs grant no private access. Backend pagination and abuse limits required.                                                                                   |

## Public website

| ID   | Requirement and acceptance criteria                                                                                                                                                                                                                                   |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-06 | `/` contains hero, product introduction, five supported types, showcase, metadata retrieval, imports, gaming integrations, categories/automation, friends/sharing, CTA, creator link/introduction and footer. Clearly free; no claims of unimplemented live features. |
| F-07 | `/about` uses supplied creator information/biography/image and project motivation; optional donation link and a simple creator website link with no description/preview. Missing URLs stay configurable/absent, never invented.                                       |
| F-08 | `/login`, `/signup`, `/forgot-password`, `/verify-email`, `/privacy`, `/terms`, `/status` are required final routes. Recovery/verification have invalid/expired/retry cases. Policy text is owner-reviewed before real accounts.                                      |

## Media and personal library

| ID   | Requirement and acceptance criteria                                                                                                                                                                                                                                                            |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-09 | Canonical internal IDs with separate namespaced external IDs and field provenance. Similar titles never automatically merge editions, remakes or ports. Provider replacement cannot destroy identity.                                                                                          |
| F-10 | Games: developers, publishers, platforms, editions, ownership and releases. Movies: directors/cast/duration/editions/regions. Anime/TV/animated series: season/episode structure, progress and airing where known. Animation alone never classifies anime.                                     |
| F-11 | Manual creation works for all five types with title/type and optional description, genre, releases, artwork, companies/studios/cast/platforms/links. Optional absent fields do not prevent creation. Later provider linking preserves every personal field.                                    |
| F-12 | Personal entries contain independent notes, ratings (0–10 or unrated), tags and type-appropriate progress. Ownership and external release information remain separate. Watchtime/playtime does not imply completion. Another user's edits cannot affect an entry.                              |
| F-13 | Categories support create/rename/delete/reorder/color/icon/description, media restrictions and shared use across types. They are user-owned, not fixed statuses. Example labels are suggestions only. Multiple assignments are approved. Deleting a group preserves all entries.               |
| F-14 | Manual collections group entries independently of categories. Smart Collections evaluate saved safe filters such as release within 90 days, Steam ownership, rating >=9, recent anime, genre and category; update when relevant data changes. Invalid rules produce errors, not arbitrary SQL. |

## Search and integrations

| ID   | Requirement and acceptance criteria                                                                                                                                                                                                                                                      |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-15 | One frontend search request fans out to appropriate approved backend providers. Debounce, cancellation, timeout, caching, rate limits, normalized deduplication and source labels required. Partial outage returns usable partial results with errors; existing valid data survives.     |
| F-16 | Prioritize IGDB, official Steam catalog and TMDB. TVmaze/OMDb/RAWG optional after terms validation. Kitsu potential; AniList excluded without authorization; Jikan availability/rights unapproved. No integration enabled solely because a public endpoint exists.                       |
| F-17 | Steam: connect via official OpenID → verify SteamID → retrieve visible games → select one/many → category map → confirm → save separate ownership records. Never request password/Guard code or imply OpenID grants private-game access.                                                 |
| F-18 | Steam collections are not exposed by official owned-games API; investigate optional local exporter. Playnite CSV/JSON supports optional desktop-assisted launcher aggregation, never a website requirement. Future Epic/GOG/EA/Ubisoft/Battle.net only via permitted interfaces/exports. |

## Releases and automation

| ID   | Requirement and acceptance criteria                                                                                                                                                                                                                                          |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-19 | Distinguish title, edition, platform/region release, DLC/expansion, season and episode. A future season does not make an existing show unreleased; a release on one platform does not establish all platforms.                                                               |
| F-20 | Adding reliably confirmed upcoming media assigns the user's designated Unreleased category. Upon confirmed release remove only the automatic assignment and apply configured destination; preserve all manual categories and personal progress. Applies to every media type. |
| F-21 | Unknown date is not unreleased. Confirmed announced/TBA behavior is configurable. Delay retains the applicable Unreleased assignment; cancellation follows user rule. Conflicting/low-confidence sources do not trigger destructive transitions.                             |
| F-22 | Event/scheduled automation handles release checks, provider sync, refresh, duplicates and transitions. Jobs are bounded, idempotent, retryable/checkpointed. Manual overrides/exclusions honored. Progress automation requires reliable source and explicit opt-in.          |
| F-23 | History shows every automatic update, source, before/after and reversal option. Undo checks current version and refuses conflicting manual changes. Replayed jobs must not repeat mutations or notifications.                                                                |

## Import Center

| ID   | Requirement and acceptance criteria                                                                                                                                                                                                                                                                                   |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-24 | Support Notion, Obsidian, Playnite, CSV, JSON, Markdown, ZIP, XLSX, HTML and XML incrementally. Notion maps databases/properties/titles/categories/status/ratings/genres/dates/notes/tags from exported CSV/Markdown/ZIP. Obsidian maps notes, YAML frontmatter, tags/properties/folders and practical linked assets. |
| F-25 | Detect → parse safely → identify types → find metadata → recognize categories → deduplicate → map → preview → correct → explicitly confirm → save → report. Preview does not mutate live entries. Preserve category names/assignments and create missing categories where appropriate.                                |
| F-26 | Never infer ownership from imports. Ambiguous matches remain correctable/manual; no title-only automatic merge. Retries avoid duplicate entries. Results show imported/skipped/unresolved/failed counts and recoverable partial results.                                                                              |
| F-27 | Bound file size, expanded archive bytes/count/depth, rows, parser time and resource usage. Reject traversal/ZIP bombs, unsafe XML/XXE, active HTML/scripts; never execute formulas or content. Prevent CSV formula injection on export. Owner checks cover files, previews, jobs and reports.                         |

## Files and profiles

| ID   | Requirement and acceptance criteria                                                                                                                                                                                                                                                                       |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-28 | R2 stores profile pictures, GIF originals, static previews, custom artwork and future attachments. External provider artwork remains external where permitted. Private uploads never become public by default.                                                                                            |
| F-29 | Short-lived direct browser PUT URL follows backend authorization; private quarantine then signature/actual format/size/dimensions/frame count/quota validation before acceptance. JPEG/PNG/WebP/GIF supported, SVG excluded. Proposed avatar limits 5 MB and 512×512; not blanket limits for all artwork. |
| F-30 | Preserve accepted animation, offer optional static WebP preview and static display for reduced motion. Failed/abandoned upload cleanup must not delete accepted assets or another user's files.                                                                                                           |

## Sharing and social safety

| ID   | Requirement and acceptance criteria                                                                                                                                                                                                                                                                                                            |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-31 | Private/friends/public/selected-user visibility for entries, collections, selected categories and whole library. Backend checks each request; revoke grants immediately for subsequent access. Block denial supersedes sharing.                                                                                                                |
| F-32 | Friend requests, configurable profile/library visibility, blocking and reporting. No discovery result exposes private notes/email. All direct links/APIs enforce the same policy as UI.                                                                                                                                                        |
| F-33 | Copy one/many entries, entire shared collections or selections across categories. Recheck access, reuse canonical metadata, create independent destination entries. Never copy source personal notes/ratings/progress automatically or modify source library. Previously copied independent records are not remote-controlled by source owner. |
| F-34 | Privacy includes account deletion and export; define retention/backup erasure limits honestly before launch. User-confirmed deletion workflow must revoke access and cancel or scope pending jobs safely.                                                                                                                                      |

## Required additional features

| ID   | Requirement and acceptance criteria                                                                                                                                                                                                                                  |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-35 | Complete versioned JSON/CSV exports and ZIP backup/restore. Restore validates format/version, previews duplicates/conflicts and requires confirmation; no silent overwrite. Document format fidelity and provider redistribution restrictions; never export secrets. |
| F-36 | Configurable notifications for upcoming releases, delays, date announcements, new seasons/episodes, invitations and sharing. Filterable entertainment release calendar retains unknown/TBA precision. Retried jobs do not duplicate deliveries.                      |
| F-37 | Provider fallback, artwork fallback, source provenance/conflict handling and health information. No API failure discards valid stored metadata.                                                                                                                      |
| F-38 | Accessibility/performance settings: reduced motion, animations off, static GIF, compact library, high contrast, reduced image quality and keyboard navigation. No task depends only on motion/color/drag.                                                            |
| F-39 | Rearrange/hide/show dashboard widgets: playing/watching, upcoming, recently added/completed, friends activity, personal statistics and favorite collections. Persist per-user layout and offer keyboard rearrangement.                                               |
| F-40 | WHAT'S NEXT?! random backlog picker filters media type/category/genre/duration/playtime/release. No match shows an empty state without silently relaxing filters or changing progress.                                                                               |
| F-41 | Owner Control Desk: users, D1/R2 usage, provider health, jobs/import failures, feedback/reports, events, maintenance and errors. Backend admin authorization and audit required; no invented metrics or self-assigned privileges.                                    |
| F-42 | Skippable onboarding covers profile/avatar/import/optional Steam/categories/library introduction; skipped steps do not block library use.                                                                                                                            |
| F-43 | Feedback: bugs, missing media, incorrect metadata, broken artwork, suggestions/general feedback; clear success/error and authorized operator review. Roadmap exposed when appropriate.                                                                               |
| F-44 | `/status` reports actual dated health checks for application/database/R2/providers/email/automation. Never checked/stale means unknown, not operational. No private diagnostic data.                                                                                 |
| F-45 | Aggregate performance measurement for initial load, JS size, search/database/Worker CPU, images/imports. Use actual measurements, minimize personal data and avoid hidden tracking.                                                                                  |

## Cross-cutting acceptance and exclusions

| ID   | Requirement and acceptance criteria                                                                                                                                                                                                                                                             |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-46 | Validate every input; prepared SQL; prevent XSS/CSRF/SSRF/traversal; endpoint rate/resource limits; safe recovery/cookies/headers; secret isolation; secure linking; admin audit. No UI-only authorization. Feature tests cover wrong owner, revoked grant, malformed input, timeout and retry. |
| F-47 | Keep domain/provider/hosting boundaries, normalized data and reviewed migrations. Build/test each stage; current docs and exact package validation; no paid services or destructive/production actions without approval.                                                                        |
| F-48 | Early-to-mid-2000s identity with readable responsive UI. No generic purple SaaS dashboard, desktop clone, heavy animation/blur, CRT dependency or large downloads.                                                                                                                              |
| F-49 | Initial exclusions: arbitrary user-defined metadata fields and multiple languages/localization. Ratings/notes/tags/categories/collections/progress remain included. Offline excluded initially; PWA is optional future consideration.                                                           |

## Workflow regression scenarios

1. A user creates manual media with only title/type during a provider outage, later links a provider ID, and retains notes/ratings/categories/progress.
2. A user imports custom categories and ambiguous editions; nothing is saved before confirmation, ownership is not inferred, a retry does not duplicate successes.
3. A release changes date/platform/region; only eligible automatic assignments transition. A manual category or later edit survives refresh and undo.
4. User B cannot access A's private entries/imports/files through guessed IDs. A grants then revokes collection access; subsequent requests fail. A block overrides an existing grant.
5. B copies authorized media from A; catalog identity is reused, personal fields are omitted, A remains unchanged and B's entry is independent.
6. Expired recovery tokens, provider 429/timeouts, malformed archives/XML and disguised images fail safely with bounded resource use and no misleading success.
7. Restore into an existing library previews conflicts, confirms choices and preserves newer data unless an explicit conflict choice changes it.
8. Keyboard/reduced-motion/mobile users can complete each implemented workflow. Service status never displays an unchecked component as healthy.

Implementation mapping follows phases 0–11 in [ROADMAP.md](../development/ROADMAP.md). No future feature is removed because it is outside this first run. Open design details (rating scale, category multiplicity, retention, privacy text, notification channels and quotas) remain Proposed/Pending validation until the dependent milestone.
