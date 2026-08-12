# Bolt's Journal - Critical Learnings

## 2025-02-12 - SQLite Index Modification & Startup Performance Optimization
**Learning:** In SQLite, `CREATE INDEX IF NOT EXISTS` will not update column ordering or layout of an index if one with the identical name already exists. In order to migrate existing local database instances without risking data corruption or dropping and recreating indexes blindly on every single application startup (which introduces noticeable performance lag and disk I/O overhead), we must query `PRAGMA index_info(<index_name>)`.
**Action:** Always programmatically inspect the existing index layout using `PRAGMA index_info(<index_name>)` at startup, and execute `DROP INDEX IF EXISTS` only if the columns or their ordering do not match the expected optimized definitions.

## 2025-02-12 - Multi-column Indexing for Exact Match and Pattern Matching
**Learning:** When queries include both exact-match filters (`agent_type`, `permission_type`) and pattern-matching evaluation (`site_pattern`), placing the exact-match columns first in the multi-column index allows SQLite to filter down matching rows entirely at the B-tree index level. This avoids scanning unnecessary index nodes and executing costly in-memory matches on irrelevant rows.
**Action:** Order index columns by placing high-cardinality and exact-match properties first before any pattern-matched or scanned columns.
