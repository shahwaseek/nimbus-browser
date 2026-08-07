# Bolt Critical Learnings Journal

This journal records critical learnings regarding performance optimizations, bottlenecks, and results specific to the Nimbus AI-Native Browser architecture.

## 2025-02-17 - [SQLite Indexing Bottleneck on LLM Routing & Cost Metering]
**Learning:** The LLM Router determines routing ('local' vs 'cloud') by querying the monthly cost spend on every routing decision. The query `SELECT SUM(cost_usd) FROM llm_calls WHERE called_at >= ?` performs a full table scan over all historic LLM call records because no index existed on the `called_at` column. Over time, as users make hundreds of LLM requests, this O(N) operation becomes a major bottleneck on the main process thread. Additionally, permission grant queries in `findActiveGrant` did not have an optimal composite index (the second column in the index was `site_pattern` which is match-filtered in JS, blocking the index from filtering by `permission_type`).
**Action:** Replaced the index on `permission_grants` to order columns as `(agent_type, permission_type, site_pattern)` instead of `(agent_type, site_pattern, permission_type)`. Added a composite index `idx_llm_calls_called_at` on `llm_calls(called_at, cost_usd)` to allow high-performance index-only scans for monthly spend queries.
