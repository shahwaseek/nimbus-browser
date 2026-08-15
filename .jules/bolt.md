# Bolt's Journal - Critical Learnings

## 2025-05-18 - SQLite Covering Indexes & Column Ordering for Permission Lookup
**Learning:** In SQLite, `CREATE INDEX IF NOT EXISTS` will not update index column ordering or key layout if an index with the same name already exists on disk. To safely migrate database indexes to an optimized column order (e.g. placing exact match equality fields before pattern matching or range filtering fields) without dropping and recreating indexes unconditionally on every startup, check `PRAGMA index_info(<index_name>)` during initial store boot and execute `DROP INDEX IF EXISTS` only if the column layout matches the legacy order.
**Action:** Always check `PRAGMA index_info` before executing conditional index creation statements when optimizing existing SQLite index definitions.
