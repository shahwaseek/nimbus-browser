import { getDb } from '../memory/store';
import { TimelineEvent, EventType, EventActor } from '../../shared/types';
import { cryptoNative } from '../memory/crypto';

export interface EmitEventParams {
  taskId?: string;
  planStepId?: string;
  eventType: EventType;
  actor: EventActor;
  description: string;
  metadataJson?: Record<string, any>;
}

export function logTimelineEvent(params: EmitEventParams): TimelineEvent {
  const db = getDb();
  const id = cryptoNative.randomUUID();
  const timestamp = Date.now();
  const metadataString = params.metadataJson ? JSON.stringify(params.metadataJson) : null;

  const stmt = db.prepare(`
    INSERT INTO timeline_events (id, task_id, plan_step_id, event_type, actor, description, metadata_json, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    params.taskId || null,
    params.planStepId || null,
    params.eventType,
    params.actor,
    params.description,
    metadataString,
    timestamp
  );

  return {
    id,
    taskId: params.taskId,
    planStepId: params.planStepId,
    eventType: params.eventType,
    actor: params.actor,
    description: params.description,
    metadataJson: params.metadataJson,
    timestamp,
  };
}

export function getTimelineEvents(taskId?: string, limit: number = 100): TimelineEvent[] {
  const db = getDb();
  let rows: any[];

  if (taskId) {
    rows = db.prepare(`
      SELECT * FROM timeline_events WHERE task_id = ? ORDER BY timestamp DESC LIMIT ?
    `).all(taskId, limit);
  } else {
    rows = db.prepare(`
      SELECT * FROM timeline_events ORDER BY timestamp DESC LIMIT ?
    `).all(limit);
  }

  return rows.map((row) => ({
    id: row.id,
    taskId: row.task_id,
    planStepId: row.plan_step_id,
    eventType: row.event_type,
    actor: row.actor,
    description: row.description,
    metadataJson: row.metadata_json ? JSON.parse(row.metadata_json) : undefined,
    timestamp: row.timestamp,
  }));
}
