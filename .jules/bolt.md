# Bolt Journal - Critical Learnings

## 2025-05-18 - SQLite `CREATE INDEX IF NOT EXISTS` Column Ordering Traps & Covering Index Optimization
**Learning:** In SQLite, `CREATE INDEX IF NOT EXISTS` will silently ignore new column definitions or column re-orderings if an index with the exact same name already exists on disk. To safely update index column order in local development / user databases without requiring manual database wipes, programmatically query `PRAGMA index_info('<index_name>')` during DB initialization and issue `DROP INDEX IF EXISTS` if the column structure needs migration.
**Action:** When re-ordering or changing columns in SQLite indexes, always check index metadata via `PRAGMA index_info` prior to index creation to trigger a safe rebuild on existing database instances.
