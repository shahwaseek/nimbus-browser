import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;

  let userDataPath: string;
  try {
    const { app } = require('electron');
    userDataPath = app ? app.getPath('userData') : path.join(process.cwd(), '.nimbus-data');
  } catch {
    userDataPath = path.join(process.cwd(), '.nimbus-data');
  }

  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
  }

  const dbPath = path.join(userDataPath, 'nimbus.db');
  dbInstance = new Database(dbPath);
  dbInstance.pragma('journal_mode = WAL');
  dbInstance.pragma('foreign_keys = ON');

  // Verify and migrate database indexes if column layout has changed
  try {
    // Check idx_grants_lookup
    const grantsLookupInfo = dbInstance.prepare("PRAGMA index_info(idx_grants_lookup)").all() as Array<{ name: string }>;
    if (grantsLookupInfo.length > 0) {
      const currentColumns = grantsLookupInfo.map(c => c.name);
      const expectedColumns = ['agent_type', 'permission_type', 'site_pattern'];
      const needsMigration = currentColumns.length !== expectedColumns.length ||
                             currentColumns.some((col, idx) => col !== expectedColumns[idx]);
      if (needsMigration) {
        dbInstance.exec("DROP INDEX IF EXISTS idx_grants_lookup");
      }
    }

    // Check idx_llm_calls_called_at
    const llmCallsInfo = dbInstance.prepare("PRAGMA index_info(idx_llm_calls_called_at)").all() as Array<{ name: string }>;
    if (llmCallsInfo.length > 0) {
      const currentColumns = llmCallsInfo.map(c => c.name);
      const expectedColumns = ['called_at', 'cost_usd'];
      const needsMigration = currentColumns.length !== expectedColumns.length ||
                             currentColumns.some((col, idx) => col !== expectedColumns[idx]);
      if (needsMigration) {
        dbInstance.exec("DROP INDEX IF EXISTS idx_llm_calls_called_at");
      }
    }
  } catch (err) {
    console.error('Failed to migrate SQLite indexes:', err);
  }

  // Initialize schema
  const schemaPath = path.join(process.cwd(), 'src', 'main', 'memory', 'schema.sql');
  if (fs.existsSync(schemaPath)) {
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    dbInstance.exec(schemaSql);
  } else {
    // Embedded inline schema initialization fallback
    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS tabs (
        id TEXT PRIMARY KEY, url TEXT NOT NULL, title TEXT, favicon_url TEXT,
        task_id TEXT, created_at INTEGER NOT NULL, last_active_at INTEGER NOT NULL, is_pinned INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT, url TEXT NOT NULL, title TEXT, visited_at INTEGER NOT NULL,
        visit_source TEXT NOT NULL CHECK(visit_source IN ('user','agent')), triggering_step_id TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_history_url ON history(url);
      CREATE INDEX IF NOT EXISTS idx_history_visited_at ON history(visited_at);

      CREATE TABLE IF NOT EXISTS downloads (
        id TEXT PRIMARY KEY, url TEXT NOT NULL, file_path TEXT NOT NULL, status TEXT NOT NULL,
        source TEXT NOT NULL, triggering_step_id TEXT, created_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS bookmarks (
        id TEXT PRIMARY KEY, url TEXT NOT NULL, title TEXT NOT NULL, folder TEXT, created_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY, goal_text TEXT NOT NULL, status TEXT NOT NULL, mode TEXT NOT NULL,
        created_at INTEGER NOT NULL, completed_at INTEGER, step_budget INTEGER NOT NULL DEFAULT 20,
        time_budget_ms INTEGER NOT NULL DEFAULT 600000, result_summary TEXT
      );
      CREATE TABLE IF NOT EXISTS plan_steps (
        id TEXT PRIMARY KEY, task_id TEXT NOT NULL, sequence INTEGER NOT NULL, depends_on TEXT,
        agent_type TEXT NOT NULL, action_description TEXT NOT NULL, risk_tier TEXT NOT NULL,
        required_scope TEXT NOT NULL, status TEXT NOT NULL, input_json TEXT, output_json TEXT,
        error_message TEXT, started_at INTEGER, completed_at INTEGER, revised_from_step_id TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_plan_steps_task ON plan_steps(task_id, sequence);

      CREATE TABLE IF NOT EXISTS permission_grants (
        id TEXT PRIMARY KEY, agent_type TEXT NOT NULL, site_pattern TEXT NOT NULL, permission_type TEXT NOT NULL,
        scope TEXT NOT NULL, granted_at INTEGER NOT NULL, expires_at INTEGER, revoked_at INTEGER, granted_via_task_id TEXT
      );
      -- Optimized lookup index to match exactly on agent_type and permission_type first (O(log N))
      -- before evaluating any site pattern matching.
      CREATE INDEX IF NOT EXISTS idx_grants_lookup ON permission_grants(agent_type, permission_type, site_pattern)
        WHERE revoked_at IS NULL;

      CREATE TABLE IF NOT EXISTS approval_decisions (
        id TEXT PRIMARY KEY, plan_step_id TEXT NOT NULL, action_summary TEXT NOT NULL, decision TEXT NOT NULL,
        decided_at INTEGER NOT NULL, self_check_passed INTEGER NOT NULL, self_check_note TEXT
      );
      CREATE TABLE IF NOT EXISTS timeline_events (
        id TEXT PRIMARY KEY, task_id TEXT, plan_step_id TEXT, event_type TEXT NOT NULL, actor TEXT NOT NULL,
        description TEXT NOT NULL, metadata_json TEXT, timestamp INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_timeline_task ON timeline_events(task_id, timestamp);
      CREATE INDEX IF NOT EXISTS idx_timeline_timestamp ON timeline_events(timestamp);

      CREATE TABLE IF NOT EXISTS task_memory (
        id TEXT PRIMARY KEY, task_id TEXT NOT NULL, key TEXT NOT NULL, value_json TEXT NOT NULL, created_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_task_memory ON task_memory(task_id, key);

      CREATE TABLE IF NOT EXISTS website_memory (
        id TEXT PRIMARY KEY, site_origin TEXT NOT NULL, summary TEXT NOT NULL, structured_notes_json TEXT,
        last_verified_at INTEGER NOT NULL, relevance_score REAL NOT NULL DEFAULT 1.0
      );
      CREATE INDEX IF NOT EXISTS idx_website_memory_origin ON website_memory(site_origin);

      CREATE TABLE IF NOT EXISTS personal_memory (
        id TEXT PRIMARY KEY, category TEXT NOT NULL, fact_encrypted BLOB NOT NULL, created_at INTEGER NOT NULL,
        last_used_at INTEGER, source_task_id TEXT
      );
      CREATE TABLE IF NOT EXISTS llm_calls (
        id TEXT PRIMARY KEY, task_id TEXT, plan_step_id TEXT, route TEXT NOT NULL, model TEXT NOT NULL,
        input_tokens INTEGER, output_tokens INTEGER, cost_usd REAL NOT NULL DEFAULT 0, latency_ms INTEGER, called_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_llm_calls_task ON llm_calls(task_id);
      -- Optimized index on called_at and cost_usd to support fast covering index range queries
      -- for calculating monthly cost spends without full table scans (O(log N) scan)
      CREATE INDEX IF NOT EXISTS idx_llm_calls_called_at ON llm_calls(called_at, cost_usd);
    `);
  }

  return dbInstance;
}
