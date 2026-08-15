# Bolt's Journal - Critical Learnings

## 2025-03-03 - SQLite `CREATE INDEX IF NOT EXISTS` Column Reordering & Covering Index Scan Optimization
**Learning:** In SQLite, `CREATE INDEX IF NOT EXISTS` is a no-op if an index with the target name already exists, even if the column order or definition in SQL has changed. To migrate existing local database files to an optimized composite column layout without unconditional startup drops, query `PRAGMA index_info(<index_name>)` in initialization logic (`store.ts`) and execute `DROP INDEX IF EXISTS` only if column migration is actually required. Additionally, indexing `(called_at, cost_usd)` on `llm_calls` forms a covering index for monthly spend aggregation, avoiding full table scans and row lookup overheads as LLM call history grows.
**Action:** When optimizing database indexes in SQLite applications, check existing index layouts with `PRAGMA index_info` prior to schema execution, and include covering columns for aggregate range queries.
