import { describe, it, expect, beforeEach } from 'vitest';
import { generatePlan } from '../../src/main/planner/planner';
import { executeTask, handleApprovalDecision } from '../../src/main/planner/dispatcher';
import { getDb } from '../../src/main/memory/store';
import { createGrant } from '../../src/main/permission-engine/grants-store';

describe('Task Planning & Dispatcher State Machine', () => {
  beforeEach(() => {
    const db = getDb();
    db.prepare(`DELETE FROM approval_decisions`).run();
    db.prepare(`DELETE FROM timeline_events`).run();
    db.prepare(`DELETE FROM plan_steps`).run();
    db.prepare(`DELETE FROM task_memory`).run();
    db.prepare(`DELETE FROM tasks`).run();
    db.prepare(`DELETE FROM permission_grants`).run();
  });

  it('generates a Zod-validated plan and inserts task into SQLite', async () => {
    const plan = await generatePlan('Research AI benchmarks', 'execute');

    expect(plan.goalText).toBe('Research AI benchmarks');
    expect(plan.steps.length).toBeGreaterThan(0);

    const db = getDb();
    const taskRow = db.prepare(`SELECT * FROM tasks WHERE goal_text = 'Research AI benchmarks' ORDER BY created_at DESC LIMIT 1`).get() as any;
    expect(taskRow).toBeDefined();

    const steps = db.prepare(`SELECT * FROM plan_steps WHERE task_id = ?`).all(taskRow.id);
    expect(steps.length).toBe(plan.steps.length);
  });

  it('pauses and requests approval on irreversible step', async () => {
    const db = getDb();
    const taskId = 'task-test-approval';
    const now = Date.now();

    db.prepare(`
      INSERT INTO tasks (id, goal_text, status, mode, created_at)
      VALUES (?, 'Book flight to Tokyo', 'planning', 'execute', ?)
    `).run(taskId, now);

    const stepId = 'step-irreversible';
    db.prepare(`
      INSERT INTO plan_steps (id, task_id, sequence, agent_type, action_description, risk_tier, required_scope, status)
      VALUES (?, ?, 1, 'form_fill', 'Submit Flight Payment', 'irreversible', ?, 'pending')
    `).run(stepId, taskId, JSON.stringify({ site: 'https://airline.com', permissionType: 'submit_form' }));

    await executeTask(taskId, null);

    const updatedTask = db.prepare(`SELECT status FROM tasks WHERE id = ?`).get(taskId) as any;
    expect(updatedTask.status).toBe('awaiting_approval');

    const updatedStep = db.prepare(`SELECT status FROM plan_steps WHERE id = ?`).get(stepId) as any;
    expect(updatedStep.status).toBe('awaiting_approval');
  });

  it('cancels task when user denies approval and NEVER auto-retries', async () => {
    const db = getDb();
    const taskId = 'task-test-deny';
    const stepId = 'step-deny';
    const now = Date.now();

    db.prepare(`
      INSERT INTO tasks (id, goal_text, status, mode, created_at)
      VALUES (?, 'Delete database table', 'awaiting_approval', 'execute', ?)
    `).run(taskId, now);

    db.prepare(`
      INSERT INTO plan_steps (id, task_id, sequence, agent_type, action_description, risk_tier, required_scope, status)
      VALUES (?, ?, 1, 'form_fill', 'Delete account', 'irreversible', ?, 'awaiting_approval')
    `).run(stepId, taskId, JSON.stringify({ site: 'https://example.com', permissionType: 'delete_data' }));

    await handleApprovalDecision(stepId, 'denied', null);

    const cancelledTask = db.prepare(`SELECT status FROM tasks WHERE id = ?`).get(taskId) as any;
    expect(cancelledTask.status).toBe('cancelled');

    const failedStep = db.prepare(`SELECT status, error_message FROM plan_steps WHERE id = ?`).get(stepId) as any;
    expect(failedStep.status).toBe('failed');
    expect(failedStep.error_message).toBe('Denied by user');
  });
});
