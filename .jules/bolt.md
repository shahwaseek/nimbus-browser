# Bolt's Journal - Critical Learnings

## 2025-02-23 - SQLite Covering Indexes for Aggregates and Permission Matching
**Learning:** In SQLite, queries using `SUM(cost_usd) WHERE called_at >= ?` are significantly faster when backed by a covering index `(called_at, cost_usd)`. This allows SQLite to fulfill aggregate cost checks (e.g. for cost caps) entirely via index B-tree scans without loading table rows into memory. Additionally, for `permission_grants` lookups querying `WHERE agent_type = ? AND permission_type = ? AND revoked_at IS NULL`, indexing `(agent_type, permission_type, site_pattern)` ensures both exact-match equality filters are evaluated directly at the index level before performing in-memory domain pattern matching (`matchSitePattern`).
**Action:** Always create covering composite indexes for frequently calculated aggregate functions (`SUM`, `COUNT`) and place exact equality columns at the prefix of partial indexes before variable/pattern columns.
