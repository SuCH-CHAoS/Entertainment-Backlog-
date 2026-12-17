# SQLite / D1 migrations

This directory is for offline development. The separate [cloud baseline](../cloud/0000_accounts.sql) excludes the test inbox. Review each subsequent migration for both targets. Never point the cloud binding at this directory.

Migration `0000_local_accounts.sql` creates the Better Auth tables, local action counters and encrypted test-mail spool. Run `npm run auth:setup` for local tests. The health probe only performs `SELECT 1`.

The CLI configuration in `scripts/auth-schema.ts` shares plugin and field options with the Worker. Run `npm run auth:schema` to regenerate `auth-schema.ts` after changing those options. Review the generated output and run `npm run db:generate`, `npm run db:check` and the local migration tests. Preserve the journal and snapshots alongside SQL. The test mailbox is for loopback use only.

When a feature is ready, add its reviewed schema, run `npm run db:generate`, review SQL/constraints and apply with `npm run db:migrate:local`. Commit generated migration SQL and Drizzle journal metadata together. Test fresh and existing local databases. Remote migrations need owner authorization; no remote script is supplied.
