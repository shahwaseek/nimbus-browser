import { PermissionType, AgentType, GrantScope } from '../../shared/types';
import { TOOL_NAMES, RISK_TIERS, ToolName } from '../../shared/constants';

export function getRiskTierForTool(toolName: string) {
  if (toolName in RISK_TIERS) {
    return RISK_TIERS[toolName as ToolName];
  }
  return 'irreversible'; // Default safe fallback
}

const originCache = new Map<string, string>();
const hostCache = new Map<string, string>();

export function extractOrigin(urlStr: string): string {
  const cached = originCache.get(urlStr);
  if (cached !== undefined) return cached;

  try {
    const url = new URL(urlStr);
    const origin = url.origin;
    originCache.set(urlStr, origin);
    return origin;
  } catch {
    originCache.set(urlStr, urlStr);
    return urlStr;
  }
}

export function matchSitePattern(sitePattern: string, targetSite: string): boolean {
  if (sitePattern === '*') return true;
  const targetOrigin = extractOrigin(targetSite);
  const patternOrigin = extractOrigin(sitePattern);
  
  if (patternOrigin === targetOrigin) return true;

  // eTLD+1 wildcard matching, e.g., *.example.com matching sub.example.com
  if (patternOrigin.startsWith('*.')) {
    const domain = patternOrigin.slice(2);
    try {
      let targetHost = hostCache.get(targetOrigin);
      if (targetHost === undefined) {
        targetHost = new URL(targetOrigin).hostname;
        hostCache.set(targetOrigin, targetHost);
      }
      return targetHost.endsWith(domain);
    } catch {
      return false;
    }
  }

  return false;
}
