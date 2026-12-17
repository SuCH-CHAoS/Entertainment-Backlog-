# Database schema design

Status: Proposed normalized model reflecting Confirmed requirements. The first local migration implements accounts, action counters and test mail. Phase 5 adds six library tables to development D1. The sections below also describe proposed future catalog and social features. The D1 read probe only verifies connectivity. Add migrations only as tested features arrive.

## Implemented phase 5 schema

The [applied SQL](../../migrations/cloud/20261217120729_private_library.sql) and [Drizzle definitions](../../src/lib/server/infrastructure/database/library-schema.ts) take precedence over proposed names below. The cloud journal tracks the six library tables independently of the earlier account SQL. Use `npm run db:cloud:check` and review output from `npm run db:cloud:generate` before any future remote migration.

- `media_items` holds private user-authored title details with a stable UUID, media type and manual source. `media_external_ids` reserves namespaced provider associations for later linking. No external records are populated yet.
- `library_entries` holds the owner's rating, progress, completion, notes, tags, ownership, store, normalized search text, timestamps, archive flag and revision. It references the media row by owner, ID and type. Each manual creation gets a distinct media ID, including when names match.
- `library_groups` separates categories and collections by kind. Names are unique per owner and kind after normalization. `library_group_types` defines allowed media. Collections allow all five. `library_memberships` references the owner, entry, type and allowed group scope. Group deletion cascades to its assignments only.
- An edit batch uses a new UUID revision for its first conditional update. Only rows with this revision qualify for dependent changes. A stale save cannot replace a newer catalog record or memberships. Archive and restore retain the same entry ID.

## Conventions and ownership

Use stable opaque text IDs generated server-side; public user IDs are separate random unique identifiers, never sequential IDs or authentication tokens. Foreign keys and unique constraints express identity; application access checks still enforce ownership. Store instants consistently as UTC integer milliseconds (Proposed), release dates with precision/timezone/region separately, booleans with SQLite checks, and small validated/versioned JSON only for bounded rules/settings. Do not put an entire library in a JSON column.

All private roots carry `owner_user_id` or equivalent explicit subject ownership. Child rows inherit ownership through enforced foreign keys; cross-user linking must be prevented by composite owner keys/constraints where supported plus server checks. Every private query starts from a verified principal and scoped repository method. Global catalog records must contain no personal notes or private imported text.

## Accounts

The [cloud baseline](../../migrations/cloud/0000_accounts.sql) includes the four Better Auth tables and `auth_window`. The offline baseline includes an extra `test_mail` table. Unit tests compare the shared statements. Keep later approved cloud migrations separate from offline test fixtures.

The generated Drizzle schema defines `user`, `account`, `session` and `verification`. Migration `0000_local_accounts.sql` enforces unique email, normalized username, public UUID and session token. Sessions and credentials reference their internal user ID. `auth_window` tracks one fixed window per local operation. `test_mail` stores encrypted local messages with an indexed expiration.

For phase 4 the Better Auth user row holds display name, username, optional biography and a server-generated public UUID. A separate profile row would duplicate this state. `/profile` projects only the verified owner’s permitted fields. Future discovery, visibility and avatar references require their own reviewed schema and projection. Public responses must exclude private preferences, email and sessions.

## Catalog

| Entity                                 | Relationship and constraints                                                                                                            | Useful indexes                                              |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| media_items                            | Internal title ID, five-type classification plus format/animation attributes, title/description, origin and optional manual owner scope | Type/title lookup; manual owner                             |
| media_external_ids                     | Many per media item; unique (provider, namespace, external_id); preserve original external string IDs                                   | media_id; provider lookup                                   |
| media_field_sources                    | Field, provider/external reference, observed time, precision/confidence, license policy                                                 | (media_id, field_name)                                      |
| media_editions                         | Many per title; version/edition identity, no title-only merge                                                                           | media_id                                                    |
| media_releases                         | Title/edition release with platform, region, release state/date/precision/source                                                        | Relevant release date/state and platform/region             |
| seasons                                | Parent series FK; provider identity and season numbering including specials                                                             | (series_id, season_number) with reviewed specials rules     |
| episodes                               | Parent season FK; episode identity/number, duration and airing information                                                              | (season_id, episode_number) with alternate numbering policy |
| media_relations (proposed when needed) | Explicit expansion/DLC/remake/port relationships, no recursive self-edge                                                                | Parent, child, relation type                                |

Credits/companies/genres/platforms may use reference/join tables once their editing/search requirements are implemented. Movie metadata includes directors/cast/duration/editions/region; games developers/publishers/platforms/editions/releases; episodic media seasons/episodes/airing. Animated movies remain movies with classification attributes; anime is not inferred solely from animation.

Manual media content is private to its creator until deliberately shared; a nullable owner/publication scope on manual records is Proposed. Linking it to a canonical provider item must preserve personal entries and must not globally publish private text. This needs explicit repository tests before implementation.

## Personal library and organization

| Entity                      | Relationship and constraints                                                                                              | Useful indexes                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| library_entries             | Owner + canonical/manual media, optional edition/release context; personal rating/notes/progress/version/added timestamps | (owner, added_at), (owner, media_id); duplicate identity policy per edition |
| store_ownership             | Owner + entry/media + store/platform/license/edition source; independent of progress                                      | (owner, store), external ownership identity                                 |
| user_categories             | Owner, label, order, color, icon, description; no mandatory fixed status enum                                             | (owner, sort_order)                                                         |
| category_media_types        | Allowed types for owner category; empty/all semantics explicit                                                            | unique (category, media_type)                                               |
| library_entry_categories    | Owner-consistent category/entry membership, manual or automatic source and rule reference                                 | (owner, category), (entry, category, assignment_source)                     |
| custom_lists                | Owner, name, manual/smart kind, description/visibility                                                                    | (owner, sort_order)                                                         |
| list_items                  | Manual list membership with owner-consistent entry and order                                                              | unique (list, entry), (list, order)                                         |
| smart_collection_rules      | One versioned bounded AST per smart list; allowlisted fields/operators, no executable SQL                                 | list_id                                                                     |
| episode_progress (proposed) | Owner/entry + episode + watched state/date; no inferred completion from watchtime                                         | unique (entry, episode)                                                     |

The owner approved many-to-many category assignments. A category may have both a manual and an automatic assignment; removing an automatic rule must preserve the manual assignment. Category deletion removes assignments after explicit user action, never media entries. Ratings use the approved 0–10 scale with null meaning unrated. Validate progress units per type; reject negatives and impossible values. Use explicit constraints rather than SQLite's nullable composite-unique behavior for edition-less duplicates.

## Social and permissions

`friendships`: participant IDs, requester, state and timestamps; unique normalized pair; no self-friend. `user_blocks`: blocker/blocked unique pair, no self-block. `user_reports`: reporter, target, reason/status; private moderation scope. `resource_shares`: owner, resource type/ID, audience (private/friends/public/selected), recipient grants, version/revocation time. A polymorphic resource ID lacks ordinary FK safety: prefer per-resource grant joins or validate target and cascade explicitly before choosing migration. Block denial wins over grants. `library_copy_events`: destination owner, permitted source reference, idempotency key/outcome; must not retain source private fields.

Indexes cover viewer/resource lookups, both friendship participants, blockers and report status. Public IDs never replace access checks. Copy creation reuses catalog metadata and makes an independent entry without source rating, notes or progress. Revocation prevents future access but cannot retract an independent copy already authorized.

## Integrations, imports and automation

`connected_accounts`: owner/provider/external account ID, verified linkage state; encrypted tokens only if needed, never Steam passwords. `store_catalog_items` and `store_catalog_sync`: public provider catalog cache, source IDs, permitted metadata, cursor/checkpoint/refresh state; no private ownership data.

`import_jobs`: owner, format/version, private staged asset, state, counts/checkpoint/idempotency and expiry. `import_records`: job/row identity, mappings, duplicate decision, result/error with bounded payload. Index (owner, created_at), (job, state), unique job/row. Preview data is not a live entry.

`automation_rules`: owner, enabled trigger/condition/action version. `automation_jobs`: owner or catalog job scope, idempotency key, cursor, lease/retry/status/next attempt. `automation_events`: affected entry, rule/source, before/after values and expected version for undo. `automation_overrides`: owner/entry/rule exclusion or manual override. A future outbox belongs in the same commit/batch as the mutation when required. Index due jobs and owner history, constrain idempotency keys. Never record private details in global job logs.

## Assets and operations

`user_assets`: owner, generated object key, purpose, quarantine/accepted/rejected state, MIME/bytes/dimensions/frame count, preview key, visibility and expiry. Unique object key; owner/state indexes. File content is in R2; D1 records ownership/lifecycle.

`notifications` and `notification_preferences`: recipient-owned records, type/channel, event identity, read/delivery state, deduplication key. `feedback_reports`: owner/submission context/status, bounded attachments. `onboarding_progress`: user + step state, skippable. `system_events`, `provider_health_checks`, `maintenance_announcements` and `performance_metrics`: restricted operator writes; public status projects only safe checked fields and timestamps. Separate private errors from public announcements, aggregate telemetry without search text or user notes. No administrative role is self-assignable.

## Migrations and portability

`migrations/sqlite` holds reviewed D1 migrations; `migrations/postgres` holds a future separately authored conversion, not identical copied SQL. The first migration applies to local D1. The connected preview uses `migrations/cloud` exclusively. Remote changes and destructive operations need authorization. Review FK deletion behavior per entity; avoid broad cascades that can delete shared canonical records.

D1 supports its own prepared statements and atomic batches; do not assume interactive `BEGIN`/callback transactions work. Test multi-write partial failure and concurrency. Keep migrations additive where possible, test fresh/existing data and restore paths, and record journal state. Backups have an application schema version independent of migration filenames.

PostgreSQL conversion must address UUID/text IDs, integer/boolean mapping, timestamp units, JSON types, case-insensitive uniqueness/collation, nullable unique keys, FTS/search, concurrency/locking, parameters and transaction behavior. No PostgreSQL deployment or migration parity is claimed. Portability is achieved by repository contracts and tested conversion, not an abstraction that hides all database differences.
