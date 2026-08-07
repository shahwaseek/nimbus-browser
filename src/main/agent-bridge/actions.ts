import { checkPermission } from '../permission-engine/engine';
import { AgentType, PermissionType } from '../../shared/types';
import { ToolName } from '../../shared/constants';

export interface ActionContext {
  agentType: AgentType;
  targetSite: string;
}

export async function executeAgentTool(
  ctx: ActionContext,
  toolName: ToolName,
  permissionType: PermissionType,
  args: Record<string, any>,
  executionCallback: () => Promise<any>
) {
  // NON-NEGOTIABLE RULE: Check permission engine before executing tool call
  const check = await checkPermission(ctx.agentType, { toolName, permissionType, args }, ctx.targetSite);

  if (check.decision === 'blocked') {
    throw new Error(`Tool execution BLOCKED by Permission Engine: ${check.reason}`);
  }

  if (check.decision === 'requires_approval') {
    return {
      status: 'awaiting_approval',
      reason: 'irreversible_tier',
      actionSummary: `Execute ${toolName} on ${ctx.targetSite}`
    };
  }

  return await executionCallback();
}
