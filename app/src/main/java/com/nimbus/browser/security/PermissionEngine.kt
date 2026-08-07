package com.nimbus.browser.security

import com.nimbus.browser.shared.*
import java.net.URI

sealed class PermissionDecision {
    object Allowed : PermissionDecision()
    object Blocked : PermissionDecision()
    object RequiresApproval : PermissionDecision()
}

class PermissionEngine(private val grantsStore: GrantsStore) {

    private val irreversiblePermissions = setOf(
        PermissionType.SUBMIT_FORM,
        PermissionType.MAKE_PAYMENT,
        PermissionType.DELETE_DATA,
        PermissionType.SEND_MESSAGE
    )

    fun checkPermission(
        agentType: AgentType,
        toolName: String,
        permissionType: PermissionType,
        targetSite: String
    ): PermissionDecision {
        val riskTier = Constants.getRiskTierForTool(toolName)

        // NON-NEGOTIABLE RULE: Irreversible actions ALWAYS require explicit human approval.
        if (riskTier == RiskTier.IRREVERSIBLE) {
            return PermissionDecision.RequiresApproval
        }

        val grant = grantsStore.findActiveGrant(agentType, targetSite, permissionType)
            ?: return PermissionDecision.Blocked

        return PermissionDecision.Allowed
    }

    fun createGrant(
        agentType: AgentType,
        sitePattern: String,
        permissionType: PermissionType,
        scope: GrantScope
    ): PermissionGrant {
        // NON-NEGOTIABLE RULE: Rejects creation of standing grants for irreversible permission types
        if (scope == GrantScope.STANDING && irreversiblePermissions.contains(permissionType)) {
            throw IllegalArgumentException("Standing scope is strictly prohibited for irreversible permission type: $permissionType")
        }

        val grant = PermissionGrant(
            agentType = agentType,
            sitePattern = sitePattern,
            permissionType = permissionType,
            scope = scope
        )

        grantsStore.saveGrant(grant)
        return grant
    }

    fun matchSitePattern(pattern: String, targetSite: String): Boolean {
        if (pattern == "*") return true
        val targetHost = extractHost(targetSite)
        val patternHost = extractHost(pattern)

        if (targetHost == patternHost) return true

        if (patternHost.startsWith("*.")) {
            val domain = patternHost.substring(2)
            return targetHost.endsWith(domain)
        }

        return false
    }

    private fun extractHost(urlStr: String): String {
        return try {
            val uri = URI(urlStr)
            uri.host ?: urlStr
        } catch (e: Exception) {
            urlStr
        }
    }
}
