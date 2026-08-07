import { getDb } from '../memory/store';
import { checkPermission } from '../permission-engine/engine';
import { ResearchAgent } from '../agents/research-agent';
import { FormFillAgent } from '../agents/form-fill-agent';
import { SummarizerAgent } from '../agents/summarizer-agent';
import { eventBus } from '../timeline/event-bus';
import { BrowserWindow } from 'electron';

export async function executeTask(taskId: string, mainWindow?: BrowserWindow | null): Promise<void> {
  const db = getDb();
  const taskRow = db.prepare(`SELECT * FROM tasks WHERE id = ?`).get(taskId) as any;
  if (!taskRow) return;

  db.prepare(`UPDATE tasks SET status = 'running' WHERE id = ?`).run(taskId);

  const steps = db.prepare(`
    SELECT * FROM plan_steps WHERE task_id = ? ORDER BY sequence ASC
  `).all(taskId) as any[];

  for (const step of steps) {
    if (step.status === 'completed' || step.status === 'skipped') continue;

    const requiredScope = JSON.parse(step.required_scope);
    const inputData = step.input_json ? JSON.parse(step.input_json) : {};

    // 1. Permission Check
    const permCheck = await checkPermission(
      step.agent_type,
      {
        toolName: step.agent_type === 'form_fill' ? 'submit_form' : 'read_page',
        permissionType: requiredScope.permissionType
      },
      requiredScope.site
    );

    if (permCheck.decision === 'blocked') {
      db.prepare(`UPDATE plan_steps SET status = 'blocked' WHERE id = ?`).run(step.id);
      db.prepare(`UPDATE tasks SET status = 'blocked' WHERE id = ?`).run(taskId);

      eventBus.emitEvent({
        taskId,
        planStepId: step.id,
        eventType: 'step_blocked',
        actor: 'system',
        description: `Step #${step.sequence} blocked: ${permCheck.reason}`
      });

      return; // Pause execution
    }

    if (permCheck.decision === 'requires_approval') {
      db.prepare(`UPDATE plan_steps SET status = 'awaiting_approval' WHERE id = ?`).run(step.id);
      db.prepare(`UPDATE tasks SET status = 'awaiting_approval' WHERE id = ?`).run(taskId);

      eventBus.emitEvent({
        taskId,
        planStepId: step.id,
        eventType: 'approval_requested',
        actor: 'system',
        description: `Human approval requested for irreversible action: ${step.action_description}`
      });

      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('approval-requested', {
          planStepId: step.id,
          actionSummary: step.action_description,
          agentType: step.agent_type,
          siteOrigin: requiredScope.site,
          dataPayload: inputData
        });
      }

      return; // Pause until user approval decision
    }

    // 2. Dispatch Agent
    db.prepare(`UPDATE plan_steps SET status = 'running', started_at = ? WHERE id = ?`).run(Date.now(), step.id);

    try {
      let agent;
      if (step.agent_type === 'research') agent = new ResearchAgent();
      else if (step.agent_type === 'form_fill') agent = new FormFillAgent();
      else agent = new SummarizerAgent();

      const output = await agent.dispatch(taskId, step.id, inputData);

      db.prepare(`
        UPDATE plan_steps SET status = 'completed', completed_at = ?, output_json = ? WHERE id = ?
      `).run(Date.now(), JSON.stringify(output), step.id);
    } catch (err: any) {
      db.prepare(`
        UPDATE plan_steps SET status = 'failed', completed_at = ?, error_message = ? WHERE id = ?
      `).run(Date.now(), err.message, step.id);

      db.prepare(`UPDATE tasks SET status = 'failed' WHERE id = ?`).run(taskId);
      return;
    }
  }

  // All steps completed
  db.prepare(`UPDATE tasks SET status = 'completed', completed_at = ? WHERE id = ?`).run(Date.now(), taskId);
  eventBus.emitEvent({
    taskId,
    eventType: 'task_completed',
    actor: 'system',
    description: `Task execution completed successfully.`
  });
}

export async function handleApprovalDecision(
  planStepId: string,
  decision: 'approved' | 'denied',
  mainWindow?: BrowserWindow | null
): Promise<void> {
  const db = getDb();
  const step = db.prepare(`SELECT * FROM plan_steps WHERE id = ?`).get(planStepId) as any;
  if (!step) return;

  const now = Date.now();
  const decisionId = `dec-${now}`;

  db.prepare(`
    INSERT INTO approval_decisions (id, plan_step_id, action_summary, decision, decided_at, self_check_passed)
    VALUES (?, ?, ?, ?, ?, 1)
  `).run(decisionId, planStepId, step.action_description, decision, now);

  if (decision === 'denied') {
    db.prepare(`UPDATE plan_steps SET status = 'failed', error_message = 'Denied by user' WHERE id = ?`).run(planStepId);
    db.prepare(`UPDATE tasks SET status = 'cancelled' WHERE id = ?`).run(step.task_id);

    eventBus.emitEvent({
      taskId: step.task_id,
      planStepId,
      eventType: 'approval_denied',
      actor: 'user',
      description: `User DENIED action: ${step.action_description}`
    });
    return;
  }

  // Approved
  eventBus.emitEvent({
    taskId: step.task_id,
    planStepId,
    eventType: 'approval_granted',
    actor: 'user',
    description: `User APPROVED action: ${step.action_description}`
  });

  // Resume task execution
  await executeTask(step.task_id, mainWindow);
}
