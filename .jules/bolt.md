# Bolt's Performance Journal ⚡

## 2025-05-18 - SQLite Partial Index Layout & Covering Scan Optimization

**Learning:** `CREATE INDEX IF NOT EXISTS` in SQLite does not re-create or update column order for an existing index. When modifying index order to improve search efficiency (e.g. moving exact-match equality columns before glob/pattern fields in `permission_grants` index, or turning an index into a covering index on `llm_calls`), existing databases will retain the old column order unless `DROP INDEX IF EXISTS` is executed or checked programmatically.

**Action:** In database initialization (`store.ts`), inspect `PRAGMA index_info(<index_name>)` prior to execution, and issue a conditional drop if column order requires migration, ensuring smooth schema evolution without unnecessary drops on every startup.
