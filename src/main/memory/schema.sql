-- ══════════════════════════════════════════════════════════════
-- CORE BROWSING (classic browser state)
-- ══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS tabs (
  id            TEXT PRIMARY KEY,
  url           TEXT NOT NULL,
  title         TEXT,
  favicon_url   TEXT,
  task_id       TEXT REFERENCES tasks(id),
  created_at    INTEGER NOT NULL,
  last_active_at INTEGER NOT NULL,
  is_pinned     INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS history (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  url           TEXT NOT NULL,
  title         TEXT,
  visited_at    INTEGER NOT NULL,
  visit_source  TEXT NOT NULL CHECK(visit_source IN ('user','agent')),
  triggering_step_id TEXT REFERENCES timeline_events(id)
);
CREATE INDEX IF NOT EXISTS idx_history_url ON history(url);
CREATE INDEX IF NOT EXISTS idx_history_visited_at ON history(visited_at);

CREATE TABLE IF NOT EXISTS downloads (
  id            TEXT PRIMARY KEY,
  url           TEXT NOT NULL,
  file_path     TEXT NOT NULL,
  status        TEXT NOT NULL CHECK(status IN ('in_progress','completed','failed','cancelled')),
  source        TEXT NOT NULL CHECK(source IN ('user','agent')),
  triggering_step_id TEXT REFERENCES timeline_events(id),
  created_at    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id            TEXT PRIMARY KEY,
  url           TEXT NOT NULL,
  title         TEXT NOT NULL,
  folder        TEXT,
  created_at    INTEGER NOT NULL
);

-- ══════════════════════════════════════════════════════════════
-- TASKS & PLANS
-- ══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS tasks (
  id            TEXT PRIMARY KEY,
  goal_text     TEXT NOT NULL,
  status        TEXT NOT NULL CHECK(status IN
                  ('planning','awaiting_approval','running','blocked',
                   'paused','completed','failed','cancelled')),
  mode          TEXT NOT NULL CHECK(mode IN ('assist','execute')),
  created_at    INTEGER NOT NULL,
  completed_at  INTEGER,
  step_budget   INTEGER NOT NULL DEFAULT 20,
  time_budget_ms INTEGER NOT NULL DEFAULT 600000,
  result_summary TEXT
);

CREATE TABLE IF NOT EXISTS plan_steps (
  id            TEXT PRIMARY KEY,
  task_id       TEXT NOT NULL REFERENCES tasks(id),
  sequence      INTEGER NOT NULL,
  depends_on    TEXT,
  agent_type    TEXT NOT NULL CHECK(agent_type IN
                  ('research','form_fill','summarizer')),
  action_description TEXT NOT NULL,
  risk_tier     TEXT NOT NULL CHECK(risk_tier IN
                  ('read_only','reversible_write','irreversible')),
  required_scope TEXT NOT NULL,
  status        TEXT NOT NULL CHECK(status IN
                  ('pending','running','blocked','awaiting_approval',
                   'completed','failed','skipped')),
  input_json    TEXT,
  output_json   TEXT,
  error_message TEXT,
  started_at    INTEGER,
  completed_at  INTEGER,
  revised_from_step_id TEXT REFERENCES plan_steps(id)
);
CREATE INDEX IF NOT EXISTS idx_plan_steps_task ON plan_steps(task_id, sequence);

-- ══════════════════════════════════════════════════════════════
-- PERMISSION ENGINE
-- ══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS permission_grants (
  id            TEXT PRIMARY KEY,
  agent_type    TEXT NOT NULL,
  site_pattern  TEXT NOT NULL,
  permission_type TEXT NOT NULL CHECK(permission_type IN
                  ('read_page','fill_form','click_reversible',
                   'submit_form','make_payment','delete_data','send_message')),
  scope         TEXT NOT NULL CHECK(scope IN ('one_time','session','standing')),
  granted_at    INTEGER NOT NULL,
  expires_at    INTEGER,
  revoked_at    INTEGER,
  granted_via_task_id TEXT REFERENCES tasks(id)
);
-- Optimized index: evaluates both exact-match properties (agent_type, permission_type)
-- on the index level before performing pattern matching on site_pattern.
-- Drop old index format first to ensure migration to the optimized column layout.
DROP INDEX IF EXISTS idx_grants_lookup;
CREATE INDEX IF NOT EXISTS idx_grants_lookup ON permission_grants(agent_type, permission_type, site_pattern)
  WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS approval_decisions (
  id            TEXT PRIMARY KEY,
  plan_step_id  TEXT NOT NULL REFERENCES plan_steps(id),
  action_summary TEXT NOT NULL,
  decision      TEXT NOT NULL CHECK(decision IN ('approved','denied')),
  decided_at    INTEGER NOT NULL,
  self_check_passed INTEGER NOT NULL,
  self_check_note TEXT
);

-- ══════════════════════════════════════════════════════════════
-- EXECUTION TIMELINE
-- ══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS timeline_events (
  id            TEXT PRIMARY KEY,
  task_id       TEXT REFERENCES tasks(id),
  plan_step_id  TEXT REFERENCES plan_steps(id),
  event_type    TEXT NOT NULL CHECK(event_type IN
                  ('plan_created','plan_revised','step_started',
                   'step_completed','step_failed','step_blocked',
                   'permission_requested','permission_granted',
                   'permission_denied','permission_revoked',
                   'approval_requested','approval_granted','approval_denied',
                   'navigation','download_started','download_completed',
                   'llm_call','task_completed','task_cancelled')),
  actor         TEXT NOT NULL CHECK(actor IN ('user','agent','system')),
  description   TEXT NOT NULL,
  metadata_json TEXT,
  timestamp     INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_timeline_task ON timeline_events(task_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_timeline_timestamp ON timeline_events(timestamp);

-- ══════════════════════════════════════════════════════════════
-- MEMORY SYSTEM
-- ══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS task_memory (
  id            TEXT PRIMARY KEY,
  task_id       TEXT NOT NULL REFERENCES tasks(id),
  key           TEXT NOT NULL,
  value_json    TEXT NOT NULL,
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_task_memory ON task_memory(task_id, key);

CREATE TABLE IF NOT EXISTS website_memory (
  id            TEXT PRIMARY KEY,
  site_origin   TEXT NOT NULL,
  summary       TEXT NOT NULL,
  structured_notes_json TEXT,
  last_verified_at INTEGER NOT NULL,
  relevance_score REAL NOT NULL DEFAULT 1.0
);
CREATE INDEX IF NOT EXISTS idx_website_memory_origin ON website_memory(site_origin);

CREATE TABLE IF NOT EXISTS personal_memory (
  id            TEXT PRIMARY KEY,
  category      TEXT NOT NULL,
  fact_encrypted BLOB NOT NULL,
  created_at    INTEGER NOT NULL,
  last_used_at  INTEGER,
  source_task_id TEXT REFERENCES tasks(id)
);

-- ══════════════════════════════════════════════════════════════
-- COST / USAGE TRACKING
-- ══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS llm_calls (
  id            TEXT PRIMARY KEY,
  task_id       TEXT REFERENCES tasks(id),
  plan_step_id  TEXT REFERENCES plan_steps(id),
  route         TEXT NOT NULL CHECK(route IN ('local','cloud')),
  model         TEXT NOT NULL,
  input_tokens  INTEGER,
  output_tokens INTEGER,
  cost_usd      REAL NOT NULL DEFAULT 0,
  latency_ms    INTEGER,
  called_at     INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_llm_calls_task ON llm_calls(task_id);
-- Optimized covering index: provides fast O(log N) covering index scans for cost cap calculations
-- which filter by called_at and sum over cost_usd.
CREATE INDEX IF NOT EXISTS idx_llm_calls_called_at ON llm_calls(called_at, cost_usd);
