# Bolt's Performance Optimization Journal

This journal records critical performance learnings, architectural patterns, bottlenecks, and results specific to the Nimbus AI-Native Browser.

## 2025-02-14 - SQLite Covering Indexes and Conditional Migration
**Learning:** SQLite's `CREATE INDEX IF NOT EXISTS` is a no-op if an index of the same name already exists, even if the column definitions/order differ. In-memory operations or startup checks that drop/recreate indexes blindly on every launch add unnecessary I/O overhead. Programmatically inspecting index structures using `PRAGMA index_info(<index_name>)` allows for safe, conditional migrations without startup penalties.
**Action:** Always check the existing index structure with `PRAGMA index_info` before executing `DROP INDEX IF EXISTS` during startup.
