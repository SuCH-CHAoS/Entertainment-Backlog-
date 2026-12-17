# ADR 0004 — Private manual library on development D1

Accepted for phase 5 on 17 December 2026. This extends [ADR 0002](0002-domain-and-data-boundaries.md) and keeps the [phase 4 test harness](0003-local-accounts.md) isolated.

## Context

The owner selected real Cloudflare services and GitHub sign-in while email remains off. The owner approved multiple categories, a 0–10 rating scale, the new development tables and an isolation exercise with two temporary Better Auth users.

## Decision

- Development commands require the owner's remote development D1 and private R2. Keep the Worker preview on loopback. Keep mail disabled. Read the OAuth client settings from the ignored Cloudflare configuration and restrict sign-in to the chosen GitHub login.
- Each manual creation gets a private catalog ID and its own personal entry ID. Equal names may represent distinct editions. Keep external identifiers separate for later provider linking.
- Store progress, completion, ownership, rating, notes and tags independently. Missing rating is null. Give categories and collections independent names and ordering, with shared storage for allowed types and memberships.
- Validate ownership and type on both the server and D1. Use D1 batches and revision checks for edits. Archiving is reversible. Confirm group deletion against the current assignment count, preserving all titles.

## Consequences

The private catalog works without a metadata service. It intentionally permits duplicate titles. Search can scan an owner's normalized fields and paginates results. A future provider must supply provenance and an explicit reconciliation flow. Shared records, automatic assignments, public access, uploads and production auth require separate review. See the [phase report](../development/PHASE_5_REPORT.md).
