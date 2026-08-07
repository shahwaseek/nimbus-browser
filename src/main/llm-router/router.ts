import { isCostCapExceeded, recordLlmCall } from './cost-meter';

export interface RouteContext {
  taskType: 'planning' | 'verification' | 'summarize' | 'synthesis' | 'extraction';
  tokenCount?: number;
  retryCount?: number;
}

export function determineRoute(ctx: RouteContext): 'local' | 'cloud' {
  // If monthly cost cap is exceeded, hard fallback to local
  if (isCostCapExceeded()) {
    return 'local';
  }

  // Section 8.2: Planning & verification calls are always cloud routed
  if (ctx.taskType === 'planning' || ctx.taskType === 'verification') {
    return 'cloud';
  }

  // Section 8.3 escalation heuristic
  if (ctx.taskType === 'synthesis') {
    return 'cloud';
  }

  if (ctx.tokenCount && ctx.tokenCount > 4000) {
    return 'cloud';
  }

  if (ctx.retryCount && ctx.retryCount > 0) {
    return 'cloud';
  }

  return 'local';
}
