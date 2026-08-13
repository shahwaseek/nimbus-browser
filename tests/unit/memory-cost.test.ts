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

  it('Configures and optimizes database indexes with exact column layout constraints', () => {
    const db = getDb();

    // Verify idx_grants_lookup has the correct columns and ordering: ['agent_type', 'permission_type', 'site_pattern']
    const grantsInfo = db.pragma("index_info(idx_grants_lookup)") as Array<{ name: string }>;
    expect(grantsInfo).toBeDefined();
    expect(grantsInfo.length).toBe(3);
    expect(grantsInfo[0].name).toBe('agent_type');
    expect(grantsInfo[1].name).toBe('permission_type');
    expect(grantsInfo[2].name).toBe('site_pattern');

    // Verify idx_llm_calls_called_at has the correct columns and ordering: ['called_at', 'cost_usd']
    const callsInfo = db.pragma("index_info(idx_llm_calls_called_at)") as Array<{ name: string }>;
    expect(callsInfo).toBeDefined();
    expect(callsInfo.length).toBe(2);
    expect(callsInfo[0].name).toBe('called_at');
    expect(callsInfo[1].name).toBe('cost_usd');
  });
});
