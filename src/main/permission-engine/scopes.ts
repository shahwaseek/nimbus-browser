import { PermissionType, AgentType, GrantScope } from '../../shared/types';
import { TOOL_NAMES, RISK_TIERS, ToolName } from '../../shared/constants';

export function getRiskTierForTool(toolName: string) {
  if (toolName in RISK_TIERS) {
    return RISK_TIERS[toolName as ToolName];
  }
  return 'irreversible'; // Default safe fallback
}

export function extractOrigin(urlStr: string): string {
  try {
    const url = new URL(urlStr);
    return url.origin;
  } catch {
    return urlStr;
  }
}

export function matchSitePattern(sitePattern: string, targetSite: string): boolean {
  if (sitePattern === '*') return true;
  const targetOrigin = extractOrigin(targetSite);
  const patternOrigin = extractOrigin(sitePattern);
  
  if (patternOrigin === targetOrigin) return true;

  // eTLD+1 wildcard matching, e.g., *.example.com matching sub.example.com and example.com
  if (patternOrigin.startsWith('*.')) {
    const domain = patternOrigin.slice(2);
    try {
      const targetHost = new URL(targetOrigin).hostname;
      return targetHost === domain || targetHost.endsWith('.' + domain);
    } catch {
      return false;
    }
  }

  return false;
}
