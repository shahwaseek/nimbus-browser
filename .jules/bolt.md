# Bolt's Journal - Critical Learnings

## 2025-05-20 - Covering composite index on LLM spend queries
**Learning:** `llm_calls` table is queried frequently during agent execution via `getMonthlySpend()` to check if monthly caps are reached (`called_at >= startOfMonth`). Querying `SUM(cost_usd)` with a single column index or unindexed filter requires fetching row data from the main table. A composite index on `(called_at, cost_usd)` enables an index-only scan (covering index scan) in SQLite, avoiding table B-tree lookups entirely.
**Action:** When creating indexes for range filter + aggregation patterns, include both the filter column and the aggregated column in the index.
