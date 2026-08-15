import { describe, it, expect, beforeEach } from 'vitest';
import { cryptoNative } from '../../src/main/memory/crypto';
import { recordLlmCall, getMonthlySpend, isCostCapExceeded } from '../../src/main/llm-router/cost-meter';
import { getDb } from '../../src/main/memory/store';

describe('Phase 5: Memory System & LLM Cost Meter Guardrails', () => {
  beforeEach(() => {
    const db = getDb();
    db.prepare(`DELETE FROM llm_calls`).run();
    db.prepare(`DELETE FROM personal_memory`).run();
    db.prepare(`DELETE FROM website_memory`).run();
  });

  it('Encrypts and decrypts personal memory facts with AES-256-GCM / safeStorage', () => {
    const plaintextFact = 'User prefers aisle seats and JFK airport';
    const encryptedBuffer = cryptoNative.encryptPersonalFact(plaintextFact);

    // Verify buffer is not raw plaintext
    expect(encryptedBuffer.toString('utf8')).not.toBe(plaintextFact);

    const decrypted = cryptoNative.decryptPersonalFact(encryptedBuffer);
    expect(decrypted).toBe(plaintextFact);
  });

  it('Accurately tracks LLM cost spend and detects when monthly cap is hit', () => {
    expect(getMonthlySpend()).toBe(0.0);
    expect(isCostCapExceeded(30.0)).toBe(false);

    // Record call 1 ($10.50)
    recordLlmCall({
      route: 'cloud',
      model: 'claude-3-5-sonnet',
      inputTokens: 1000,
      outputTokens: 500,
      costUsd: 10.50
    });

    expect(getMonthlySpend()).toBe(10.50);
    expect(isCostCapExceeded(30.0)).toBe(false);

    // Record call 2 ($20.00)
    recordLlmCall({
      route: 'cloud',
      model: 'claude-3-5-sonnet',
      inputTokens: 2000,
      outputTokens: 1000,
      costUsd: 20.00
    });

    expect(getMonthlySpend()).toBe(30.50);
    expect(isCostCapExceeded(30.0)).toBe(true);
  });

  it('Stores and retrieves website memory entries with relevance scoring', () => {
    const db = getDb();
    const now = Date.now();

    db.prepare(`
      INSERT INTO website_memory (id, site_origin, summary, structured_notes_json, last_verified_at, relevance_score)
      VALUES ('web-1', 'https://airline.com', 'Booking checkout flow has 3 steps', '{"steps":3}', ?, 1.0)
    `).run(now);

    const row = db.prepare(`SELECT * FROM website_memory WHERE site_origin = 'https://airline.com'`).get() as any;
    expect(row.summary).toBe('Booking checkout flow has 3 steps');
    expect(row.relevance_score).toBe(1.0);
  });

  it('Uses covering index idx_llm_calls_called_at for cost meter queries', () => {
    const db = getDb();
    const indexes = db.prepare(`PRAGMA index_list('llm_calls')`).all() as any[];
    const calledAtIdx = indexes.find(i => i.name === 'idx_llm_calls_called_at');
    expect(calledAtIdx).toBeDefined();

    const info = db.prepare(`PRAGMA index_info('idx_llm_calls_called_at')`).all() as any[];
    expect(info.map(i => i.name)).toEqual(['called_at', 'cost_usd']);

    // Check query execution plan for monthly spend query
    const plan = db.prepare(`EXPLAIN QUERY PLAN SELECT SUM(cost_usd) as total FROM llm_calls WHERE called_at >= ?`).all(0) as any[];
    const planDetail = plan.map(p => p.detail || p.detail_text || '').join(' ');
    expect(planDetail).toContain('idx_llm_calls_called_at');
  });
});
