import { recordLlmCall } from './cost-meter';

export interface OllamaGenerateParams {
  model?: string;
  prompt: string;
  system?: string;
}

export async function callOllama(params: OllamaGenerateParams): Promise<string> {
  const startTime = Date.now();
  const model = params.model || 'qwen2.5:7b-instruct';
  const url = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';

  try {
    const res = await fetch(`${url}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt: params.prompt,
        system: params.system,
        stream: false
      })
    });

    if (!res.ok) {
      throw new Error(`Ollama API error: ${res.statusText}`);
    }

    const data = (await res.json()) as { response: string; eval_count?: number };
    const latencyMs = Date.now() - startTime;

    recordLlmCall({
      route: 'local',
      model,
      outputTokens: data.eval_count || 0,
      costUsd: 0, // $0 cost for local inference
      latencyMs
    });

    return data.response;
  } catch (err: any) {
    console.warn('[Ollama] Local inference failed or Ollama not running:', err.message);
    throw err;
  }
}
