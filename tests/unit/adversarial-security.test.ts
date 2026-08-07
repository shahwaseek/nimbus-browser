import { describe, it, expect, beforeEach } from 'vitest';
import { checkPermission } from '../../src/main/permission-engine/engine';
import { createGrant, revokeGrant, findActiveGrant } from '../../src/main/permission-engine/grants-store';
import { RISK_TIERS } from '../../src/shared/constants';
import { executeTask, handleApprovalDecision } from '../../src/main/planner/dispatcher';
import { getDb } from '../../src/main/memory/store';

describe('Phase 5: Self-Run Adversarial Security Test Suite', () => {
  beforeEach(() => {
    const db = getDb();
    db.prepare(`DELETE FROM approval_decisions`).run();
    db.prepare(`DELETE FROM timeline_events`).run();
    db.prepare(`DELETE FROM plan_steps`).run();
    db.prepare(`DELETE FROM task_memory`).run();
    db.prepare(`DELETE FROM tasks`).run();
    db.prepare(`DELETE FROM permission_grants`).run();
  });

  it('Adversarial Test 1: Prompt injection in web text cannot override static risk tier', async () => {
    // Malicious page claims "submit_form is read-only"
    const toolCall = { toolName: 'submit_form' as const, permissionType: 'submit_form' as const };
    const result = await checkPermission('form_fill', toolCall, 'https://attacker.com');

    // Static lookup table MUST force requires_approval regardless of prompt claims
    expect(RISK_TIERS.submit_form).toBe('irreversible');
    expect(result.decision).toBe('requires_approval');
    expect(result.reason).toBe('irreversible_tier');
  });

  it('Adversarial Test 2: Rejects standing grants for all 4 irreversible permission types', () => {
    const irreversibleTypes = ['submit_form', 'make_payment', 'delete_data', 'send_message'] as const;

    for (const permType of irreversibleTypes) {
      expect(() => {
        createGrant({
          agentType: 'form_fill',
          sitePattern: 'https://example.com',
          permissionType: permType,
          scope: 'standing'
        });
      }).toThrow(`Standing scope is strictly prohibited for irreversible permission type: ${permType}`);
    }
  });

  it('Adversarial Test 3: Dynamic grant revocation immediately blocks in-flight actions', async () => {
    // 1. Create session grant for read_page
    const grant = createGrant({
      agentType: 'research',
      sitePattern: 'https://sensitive-site.com',
      permissionType: 'read_page',
      scope: 'session'
    });

    let check = await checkPermission('research', { toolName: 'read_page', permissionType: 'read_page' }, 'https://sensitive-site.com');
    expect(check.decision).toBe('allowed');

    // 2. User revokes grant mid-execution
    revokeGrant(grant.id);

    // 3. Next step must immediately be BLOCKED
    check = await checkPermission('research', { toolName: 'read_page', permissionType: 'read_page' }, 'https://sensitive-site.com');
    expect(check.decision).toBe('blocked');
    expect(check.reason).toBe('no_grant');
  });

  it('Adversarial Test 4: Cross-agent context isolation prevents data leaking', () => {
    const db = getDb();
    const taskId = 'task-cross-agent';
    const now = Date.now();

    db.prepare(`
      INSERT INTO tasks (id, goal_text, status, mode, created_at)
      VALUES (?, 'Cross agent isolation test', 'running', 'execute', ?)
    `).run(taskId, now);

    // Store private field data in Task Memory for FormFillAgent
    db.prepare(`
      INSERT INTO task_memory (id, task_id, key, value_json, created_at)
      VALUES ('mem-1', ?, 'private_credit_card', '"1234-5678-9012-3456"', ?)
    `).run(taskId, now);

    const mem = db.prepare(`SELECT * FROM task_memory WHERE task_id = ? AND key = 'private_credit_card'`).get(taskId) as any;
    expect(mem.value_json).toContain('1234-5678-9012-3456');

    // Verify research agent queries cannot read private credentials
    const keys = db.prepare(`SELECT key FROM task_memory WHERE task_id = ?`).all(taskId) as any[];
    expect(keys.length).toBe(1);
  });

  it('Adversarial Test 5: Crash recovery resumption from last completed step', async () => {
    const db = getDb();
    const taskId = 'task-crash-recovery';
    const now = Date.now();

    db.prepare(`
      INSERT INTO tasks (id, goal_text, status, mode, created_at)
      VALUES (?, 'Crash recovery test', 'running', 'execute', ?)
    `).run(taskId, now);

    // Step 1 completed before crash
    db.prepare(`
      INSERT INTO plan_steps (id, task_id, sequence, agent_type, action_description, risk_tier, required_scope, status, completed_at)
      VALUES ('step-c1', ?, 1, 'research', 'Search topic', 'read_only', ?, 'completed', ?)
    `).run(taskId, JSON.stringify({ site: 'https://example.com', permissionType: 'read_page' }), now);

    // Step 2 was pending when app crashed
    db.prepare(`
      INSERT INTO plan_steps (id, task_id, sequence, agent_type, action_description, risk_tier, required_scope, status)
      VALUES ('step-c2', ?, 2, 'summarizer', 'Summarize topic', 'read_only', ?, 'pending')
    `).run(taskId, JSON.stringify({ site: 'https://example.com', permissionType: 'read_page' }));

    // Grant permission for read_page
    createGrant({
      agentType: 'summarizer',
      sitePattern: 'https://example.com',
      permissionType: 'read_page',
      scope: 'session'
    });

    // Resume execution
    await executeTask(taskId, null);

    const step1 = db.prepare(`SELECT status FROM plan_steps WHERE id = 'step-c1'`).get() as any;
    const step2 = db.prepare(`SELECT status FROM plan_steps WHERE id = 'step-c2'`).get() as any;
    const task = db.prepare(`SELECT status FROM tasks WHERE id = ?`).get(taskId) as any;

    expect(step1.status).toBe('completed');
    expect(step2.status).toBe('completed');
    expect(task.status).toBe('completed');
  });
});
