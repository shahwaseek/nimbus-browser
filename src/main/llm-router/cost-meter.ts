import { getDb } from '../memory/store';
import { DEFAULT_MONTHLY_COST_CAP_USD } from '../../shared/constants';
import { cryptoNative } from '../memory/crypto';

export interface RecordLlmCallParams {
  taskId?: string;
  planStepId?: string;
  route: 'local' | 'cloud';
  model: string;
  inputTokens?: number;
  outputTokens?: number;
  costUsd: number;
  latencyMs?: number;
}

export function recordLlmCall(params: RecordLlmCallParams): void {
  const db = getDb();
  const id = cryptoNative.randomUUID();
  const now = Date.now();

  const stmt = db.prepare(`
    INSERT INTO llm_calls (id, task_id, plan_step_id, route, model, input_tokens, output_tokens, cost_usd, latency_ms, called_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    params.taskId || null,
    params.planStepId || null,
    params.route,
    params.model,
    params.inputTokens || null,
    params.outputTokens || null,
    params.costUsd,
    params.latencyMs || null,
    now
  );
}

export function getMonthlySpend(): number {
  const db = getDb();
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  // Fully optimized via 'idx_llm_calls_called_at' covering index on (called_at, cost_usd).
  // SQLite performs a fast O(log N) covering index scan on the B-tree and sums cost_usd
  // directly from the index nodes, entirely avoiding loading table data blocks.
  const row = db.prepare(`
    SELECT SUM(cost_usd) as total FROM llm_calls WHERE called_at >= ?
  `).get(startOfMonth.getTime()) as { total: number | null };

  return row?.total || 0.0;
}

export function isCostCapExceeded(cap: number = DEFAULT_MONTHLY_COST_CAP_USD): boolean {
  return getMonthlySpend() >= cap;
}
