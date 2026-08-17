# Bolt's Journal - Critical Learnings

## 2025-05-18 - SQLite Covering Index & Column Layout Optimization for Permission & Cost Scans

**Learning:**
In SQLite, composite indexes evaluate columns strictly left-to-right. In `permission_grants`, querying on `(agent_type, site_pattern, permission_type)` forced index scans to evaluate wildcard-matched site patterns before exact matches on `permission_type`. By reordering the index columns to `(agent_type, permission_type, site_pattern)`, both exact match columns filter the candidate set at the B-tree index level before evaluating candidate site patterns.
Furthermore, `CREATE INDEX IF NOT EXISTS` in SQLite does NOT update or recreate existing indexes if an index with the same name already exists on disk. Migrating existing databases requires programmatic checking via `PRAGMA index_info('<index_name>')` followed by `DROP INDEX IF EXISTS`.
Finally, adding a covering index `(called_at, cost_usd)` on `llm_calls` converts `SUM(cost_usd) WHERE called_at >= startOfMonth` from an O(N) full table scan into an O(log N) index-only scan, eliminating table page reads for monthly spend tracking.

**Action:**
When optimizing SQLite queries with composite indexes, always order exact match columns first before glob/pattern columns. Always check PRAGMA index info during schema startup when modifying index layouts on existing local databases.
