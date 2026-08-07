import { recordLlmCall } from './cost-meter';

export interface ClaudeMessageParams {
  systemPrompt?: string;
  prompt: string;
  model?: string;
  taskId?: string;
  planStepId?: string;
}

export async function callClaude(params: ClaudeMessageParams): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const startTime = Date.now();
  const model = params.model || 'claude-3-5-sonnet-20241022';

  if (!apiKey) {
    throw new Error('Claude API key not configured. Set ANTHROPIC_API_KEY in environment.');
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      model,
      max_tokens: 2048,
      system: params.systemPrompt,
      messages: [{ role: 'user', content: params.prompt }]
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Claude API HTTP ${response.status}: ${errText}`);
  }

  const data = (await response.json()) as any;
  const latencyMs = Date.now() - startTime;
  const inputTokens = data.usage?.input_tokens || 0;
  const outputTokens = data.usage?.output_tokens || 0;

  // Approximate Sonnet pricing: $3 / 1M input tokens, $15 / 1M output tokens
  const costUsd = (inputTokens * 3 + outputTokens * 15) / 1000000;

  recordLlmCall({
    taskId: params.taskId,
    planStepId: params.planStepId,
    route: 'cloud',
    model,
    inputTokens,
    outputTokens,
    costUsd,
    latencyMs
  });

  const textContent = data.content?.[0]?.text || '';
  return textContent;
}
