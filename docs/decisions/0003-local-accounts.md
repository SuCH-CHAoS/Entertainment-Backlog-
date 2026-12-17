# ADR 0003 — Local accounts and test email

**2026-12-17 · Adopted for phase 4 local testing.** Production configuration remains pending validation.

## Context

The [brief](../requirements/MASTER_PROMPT.md) calls for Better Auth, username or email login, recovery, verification and private profiles before library work. We have no verified sender or approved cloud environment. Local tests need to exercise the actual session and database paths without sending mail.

## Decision

Use Better Auth 1.7.30 and its matching Drizzle adapter against local D1. Share plugin and field options between the schema generator and the Worker. Generate the SQLite tables from these options and review the SQL before applying migrations. Keep password hashing and all code, session and credential operations in Better Auth.

- SvelteKit server actions call a small selection of typed Better Auth APIs. The final SvelteKit cookie plugin propagates response cookies. No general authentication handler is mounted. A verified session is required for each profile read and edit.
- Give each user an internal ID, a separate server-generated public UUID, a unique normalized username and an editable display name. Public IDs support later discovery. They grant no access. Keep profiles private until sharing rules exist.
- Enable submissions only on a loopback host with an explicit local setting and distinct random secrets. Restrict registration and mail to fictional `.test` addresses. Store encrypted test deliveries separately from Better Auth's hashed verification records. A local command creates a temporary readable snapshot. There is no inbox route or third-party delivery.
- Use one D1 rate window per action across the local instance. Keep the forms usable without client scripts. Serve account responses with private cache controls.

## Consequences

The [local setup](../../README.md#try-a-local-account) exercises registration, recovery and revocation without a provider account. Anyone with the local keys and database can read test mail. Use fictional data and delete snapshots after use. This edition is unsuitable for a shared host.

Production requires a reviewed delivery adapter, trusted HTTPS origin, source and per-account throttling, fault handling and measured CPU on the target plan. Multiple adapter writes can partially complete. A failed reset can spend the code and revoke sessions before updating the password. See the [failure test and release gates](../development/PHASE_4_REPORT.md). Keep the existing hash strength. Any change in cost or runtime requires owner review.
