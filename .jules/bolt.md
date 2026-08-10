# Bolt's Performance Journal - Critical Learnings Only

## 2025-02-23 - [SQLite Index Layout Optimization]
**Learning:** SQLite's `CREATE INDEX IF NOT EXISTS` statement does not alter or rebuild an existing index if its name already exists. Simply changing the index definition in `schema.sql` has no effect on existing local databases. To apply layout optimizations (such as covering indexes or specific column orderings), we must drop the index first before recreating it.
**Action:** Programmatically query `PRAGMA index_info(<index_name>)` during database initialization to check column order/structure, and execute `DROP INDEX IF EXISTS` only if a migration is required, preventing redundant drops/creates on every startup.
