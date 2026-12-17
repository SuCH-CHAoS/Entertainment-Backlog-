# ADR 0002: Separate catalog, personal data and infrastructure

Date: 2026-12-16. Status: Accepted architecture direction from the owner; detailed schema/UX choices remain Proposed.

## Problem and options

A single provider-owned media record or fixed status list would lose manual entries, edition differences and personal organization. Options were a provider-keyed tracker with fixed statuses, a highly generic entity/field engine, or a normalized catalog plus independently owned library records.

## Decision

Use canonical internal media IDs with namespaced external IDs and field provenance. Store personal entries, categories, collections, progress and ownership separately. Private manual records must not leak into a global catalog. Propose many-to-many category assignments with manual/automatic origin and rule ID; validate the UX before migration. Keep small ports at actual external boundaries, not speculative interfaces for every potential table.

## Consequences

Copying shared media creates independent entries and excludes another user's personal fields. Automation can remove only its own assignments and must detect manual changes. Linking metadata preserves user information. Database-specific transactions, constraints and migrations belong in adapters; Node/PostgreSQL portability is deliberate future work, not an assertion that SQLite syntax is portable. No full schema is created until feature acceptance criteria are implemented.
