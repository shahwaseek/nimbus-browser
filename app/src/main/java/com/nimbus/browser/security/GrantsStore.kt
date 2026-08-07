package com.nimbus.browser.security

import com.nimbus.browser.shared.*
import java.util.concurrent.CopyOnWriteArrayList

class GrantsStore {
    private val grants = CopyOnWriteArrayList<PermissionGrant>()

    fun saveGrant(grant: PermissionGrant) {
        grants.add(grant)
    }

    fun findActiveGrant(
        agentType: AgentType,
        targetSite: String,
        permissionType: PermissionType
    ): PermissionGrant? {
        val now = System.currentTimeMillis()
        return grants.firstOrNull { g ->
            g.agentType == agentType &&
            g.permissionType == permissionType &&
            g.revokedAt == null &&
            (g.expiresAt == null || g.expiresAt!! > now)
        }
    }

    fun revokeGrant(grantId: String) {
        val grant = grants.firstOrNull { it.id == grantId }
        grant?.revokedAt = System.currentTimeMillis()
    }

    fun getActiveGrants(): List<PermissionGrant> {
        val now = System.currentTimeMillis()
        return grants.filter { it.revokedAt == null && (it.expiresAt == null || it.expiresAt!! > now) }
    }
}
