import { GeneratedPlanSchema, GeneratedPlan } from './plan-schema';
import { callClaude } from '../llm-router/claude-client';
import { callOllama } from '../llm-router/ollama-client';
import { determineRoute } from '../llm-router/router';
import { getDb } from '../memory/store';
import { cryptoNative } from '../memory/crypto';
import { eventBus } from '../timeline/event-bus';

export async function generatePlan(goalText: string, mode: 'assist' | 'execute'): Promise<GeneratedPlan> {
  const systemPrompt = `You are Nimbus Browser Planner. Given a user goal, output a structured JSON plan matching this exact schema:
{
  "goalText": string,
  "mode": "assist" | "execute",
  "estimatedSteps": number,
  "steps": [
    {
      "sequence": 1,
      "agentType": "research" | "form_fill" | "summarizer",
      "actionDescription": string,
      "riskTier": "read_only" | "reversible_write" | "irreversible",
      "requiredScope": {
        "site": string,
        "permissionType": "read_page" | "fill_form" | "click_reversible" | "submit_form" | "make_payment" | "delete_data" | "send_message"
      },
      "inputData": object (optional)
    }
  ]
}
RULES:
1. Irreversible actions (submit form, pay, delete) MUST have riskTier = "irreversible".
2. Only output valid raw JSON without markdown backticks.`;

  const prompt = `Goal: "${goalText}". Mode: "${mode}". Generate the structured plan.`;
  const route = determineRoute({ taskType: 'planning' });

  let rawResponse: string;

  if (route === 'cloud' && process.env.ANTHROPIC_API_KEY) {
    try {
      rawResponse = await callClaude({ systemPrompt, prompt });
    } catch {
      // Fallback to offline heuristic generator if API unconfigured
      rawResponse = generateFallbackJson(goalText, mode);
    }
  } else {
    try {
      rawResponse = await callOllama({ system: systemPrompt, prompt });
    } catch {
      rawResponse = generateFallbackJson(goalText, mode);
    }
  }

  // Clean JSON formatting
  const cleanJson = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
  const parsedObj = JSON.parse(cleanJson);
  const validatedPlan = GeneratedPlanSchema.parse(parsedObj);

  // Persist task and steps in SQLite
  const db = getDb();
  const taskId = cryptoNative.randomUUID();
  const now = Date.now();

  db.prepare(`
    INSERT INTO tasks (id, goal_text, status, mode, created_at, step_budget, time_budget_ms)
    VALUES (?, ?, 'planning', ?, ?, 20, 600000)
  `).run(taskId, goalText, mode, now);

  const insertStepStmt = db.prepare(`
    INSERT INTO plan_steps (id, task_id, sequence, agent_type, action_description, risk_tier, required_scope, status, input_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
  `);

  for (const step of validatedPlan.steps) {
    const stepId = cryptoNative.randomUUID();
    insertStepStmt.run(
      stepId,
      taskId,
      step.sequence,
      step.agentType,
      step.actionDescription,
      step.riskTier,
      JSON.stringify(step.requiredScope),
      JSON.stringify(step.inputData || {})
    );
  }

  eventBus.emitEvent({
    taskId,
    eventType: 'plan_created',
    actor: 'system',
    description: `Generated structured plan with ${validatedPlan.steps.length} step(s) for "${goalText}"`,
    metadataJson: { plan: validatedPlan }
  });

  return validatedPlan;
}

function generateFallbackJson(goalText: string, mode: 'assist' | 'execute'): string {
  return JSON.stringify({
    goalText,
    mode,
    estimatedSteps: 2,
    steps: [
      {
        sequence: 1,
        agentType: 'research',
        actionDescription: `Search and read relevant web content for "${goalText}"`,
        riskTier: 'read_only',
        requiredScope: { site: 'https://www.google.com', permissionType: 'read_page' },
        inputData: { query: goalText }
      },
      {
        sequence: 2,
        agentType: 'summarizer',
        actionDescription: 'Synthesize findings and format summary response',
        riskTier: 'read_only',
        requiredScope: { site: 'https://www.google.com', permissionType: 'read_page' },
        inputData: { query: goalText }
      }
    ]
  });
}
