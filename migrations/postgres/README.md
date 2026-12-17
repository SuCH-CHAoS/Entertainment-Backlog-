# PostgreSQL portability target

Not implemented. Author separate migrations and a data conversion plan if a future hosting/database change is approved. Do not copy SQLite migrations and call them portable. See DATABASE_SCHEMA for type, collation, uniqueness and transaction differences. No PostgreSQL dependency or deployment is installed.
