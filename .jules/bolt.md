# Bolt's Optimization Journal

## 2025-02-18 - SQLite Column Reordering on Existing Indexes
**Learning:** In SQLite, `CREATE INDEX IF NOT EXISTS` does not update the column ordering or filter conditions if an index with the same name already exists. When optimizing column layout for existing local databases, the old index must be dropped using `DROP INDEX IF EXISTS` prior to recreating it.
**Action:** Always include a `DROP INDEX IF EXISTS <index_name>` statement before running `CREATE INDEX IF NOT EXISTS <index_name>` with new column orderings to ensure the migration executes correctly.
