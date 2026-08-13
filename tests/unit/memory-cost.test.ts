import { describe, it, expect, beforeEach } from 'vitest';
import { cryptoNative } from '../../src/main/memory/crypto';
import { recordLlmCall, getMonthlySpend, isCostCapExceeded } from '../../src/main/llm-router/cost-meter';
import { getDb, verifyAndMigrateIndexes } from '../../src/main/memory/store';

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

  it('Verifies and migrates database indexes when layout is incorrect', () => {
    const db = getDb();

    // 1. Drop existing indexes to set up test state
    db.exec(`DROP INDEX IF EXISTS idx_grants_lookup`);
    db.exec(`DROP INDEX IF EXISTS idx_llm_calls_called_at`);

    // 2. Create the indexes with incorrect/non-optimal layout
    db.exec(`CREATE INDEX idx_grants_lookup ON permission_grants(site_pattern, agent_type, permission_type)`);
    db.exec(`CREATE INDEX idx_llm_calls_called_at ON llm_calls(cost_usd, called_at)`);

    // Verify index_info returns the wrong layout initially
    const initialGrantsLayout = (db.pragma("index_info(idx_grants_lookup)") as any[]).map(r => r.name);
    expect(initialGrantsLayout).toEqual(['site_pattern', 'agent_type', 'permission_type']);

    const initialLlmLayout = (db.pragma("index_info(idx_llm_calls_called_at)") as any[]).map(r => r.name);
    expect(initialLlmLayout).toEqual(['cost_usd', 'called_at']);

    // 3. Call verifyAndMigrateIndexes
    verifyAndMigrateIndexes(db);

    // 4. Verify they have been migrated to the correct layouts
    const finalGrantsLayout = (db.pragma("index_info(idx_grants_lookup)") as any[]).map(r => r.name);
    expect(finalGrantsLayout).toEqual(['agent_type', 'permission_type', 'site_pattern']);

    const finalLlmLayout = (db.pragma("index_info(idx_llm_calls_called_at)") as any[]).map(r => r.name);
    expect(finalLlmLayout).toEqual(['called_at', 'cost_usd']);
  });
});
