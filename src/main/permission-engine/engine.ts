import { AgentType, PermissionType } from '../../shared/types';
import { TOOL_NAMES, RISK_TIERS, ToolName } from '../../shared/constants';
import { findActiveGrant } from './grants-store';

export interface ToolCall {
  toolName: ToolName;
  permissionType: PermissionType;
  args?: Record<string, any>;
}

export interface PermissionDecision {
  decision: 'allowed' | 'blocked' | 'requires_approval';
  reason?: string;
  grantId?: string;
}

export async function checkPermission(
  agentType: AgentType,
  action: ToolCall,
  targetSite: string
): Promise<PermissionDecision> {
  const riskTier = RISK_TIERS[action.toolName] || 'irreversible';

  // Irreversible actions ALWAYS require human approval regardless of standing grant.
  if (riskTier === 'irreversible') {
    return { decision: 'requires_approval', reason: 'irreversible_tier' };
  }

  const grant = findActiveGrant(agentType, targetSite, action.permissionType);
  if (!grant) {
    return { decision: 'blocked', reason: 'no_grant' };
  }

  return { decision: 'allowed', grantId: grant.id };
}
