## 2025-02-15 - [SQLite Index Column Order Migration]
**Learning:** In SQLite, `CREATE INDEX IF NOT EXISTS` does not update column ordering if an index with the same name already exists. Dropping and recreating SQLite indexes on every launch can cause startup performance overhead, so querying `PRAGMA index_info(<index_name>)` first and dropping only when needed is crucial.
**Action:** Programmatically query `PRAGMA index_info` in store.ts database initialization and only drop the index if the columns are in the suboptimal order.
