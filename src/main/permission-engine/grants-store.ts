import { getDb } from '../memory/store';
import { PermissionGrant, AgentType, PermissionType, GrantScope } from '../../shared/types';
import { matchSitePattern } from './scopes';
import { cryptoNative } from '../memory/crypto';

export interface CreateGrantParams {
  agentType: AgentType;
  sitePattern: string;
  permissionType: PermissionType;
  scope: GrantScope;
  grantedViaTaskId?: string;
  expiresAt?: number;
}

const IRREVERSIBLE_PERMISSIONS: PermissionType[] = [
  'submit_form',
  'make_payment',
  'delete_data',
  'send_message',
];

export function createGrant(params: CreateGrantParams): PermissionGrant {
  // Enforce non-negotiable rule: standing grant cannot be issued for irreversible permissions
  if (params.scope === 'standing' && IRREVERSIBLE_PERMISSIONS.includes(params.permissionType)) {
    throw new Error(`Standing scope is strictly prohibited for irreversible permission type: ${params.permissionType}`);
  }

  const db = getDb();
  const id = cryptoNative.randomUUID();
  const now = Date.now();

  const stmt = db.prepare(`
    INSERT INTO permission_grants (id, agent_type, site_pattern, permission_type, scope, granted_at, expires_at, granted_via_task_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    params.agentType,
    params.sitePattern,
    params.permissionType,
    params.scope,
    now,
    params.expiresAt || null,
    params.grantedViaTaskId || null
  );

  return {
    id,
    agentType: params.agentType,
    sitePattern: params.sitePattern,
    permissionType: params.permissionType,
    scope: params.scope,
    grantedAt: now,
    expiresAt: params.expiresAt,
    grantedViaTaskId: params.grantedViaTaskId,
  };
}

export function findActiveGrant(
  agentType: AgentType,
  targetSite: string,
  permissionType: PermissionType
): PermissionGrant | null {
  const db = getDb();
  const now = Date.now();

  // Fully optimized by utilizing 'idx_grants_lookup' indexed on (agent_type, permission_type, site_pattern).
  // This allows SQLite to perform an extremely fast direct index seek to evaluate exact matches on
  // both agent_type and permission_type, filtering at the database engine level before in-memory pattern matching is run.
  const rows = db.prepare(`
    SELECT * FROM permission_grants
    WHERE agent_type = ? AND permission_type = ? AND revoked_at IS NULL
    AND (expires_at IS NULL OR expires_at > ?)
  `).all(agentType, permissionType, now) as any[];

  for (const row of rows) {
    if (matchSitePattern(row.site_pattern, targetSite)) {
      return {
        id: row.id,
        agentType: row.agent_type,
        sitePattern: row.site_pattern,
        permissionType: row.permission_type,
        scope: row.scope,
        grantedAt: row.granted_at,
        expiresAt: row.expires_at,
        revokedAt: row.revoked_at,
        grantedViaTaskId: row.granted_via_task_id,
      };
    }
  }

  return null;
}

export function revokeGrant(grantId: string): void {
  const db = getDb();
  const now = Date.now();
  db.prepare(`UPDATE permission_grants SET revoked_at = ? WHERE id = ?`).run(now, grantId);
}

export function listActiveGrants(): PermissionGrant[] {
  const db = getDb();
  const now = Date.now();
  const rows = db.prepare(`
    SELECT * FROM permission_grants
    WHERE revoked_at IS NULL AND (expires_at IS NULL OR expires_at > ?)
    ORDER BY granted_at DESC
  `).all(now) as any[];

  return rows.map((row) => ({
    id: row.id,
    agentType: row.agent_type,
    sitePattern: row.site_pattern,
    permissionType: row.permission_type,
    scope: row.scope,
    grantedAt: row.granted_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
    grantedViaTaskId: row.granted_via_task_id,
  }));
}
