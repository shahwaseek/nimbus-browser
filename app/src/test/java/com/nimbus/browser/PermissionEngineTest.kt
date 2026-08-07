package com.nimbus.browser

import com.nimbus.browser.security.*
import com.nimbus.browser.shared.*
import org.junit.Test
import org.junit.Assert.*

class PermissionEngineTest {

    private val grantsStore = GrantsStore()
    private val permissionEngine = PermissionEngine(grantsStore)

    @Test
    fun testSubmitFormRequiresApproval() {
        val decision = permissionEngine.checkPermission(
            agentType = AgentType.FORM_FILL,
            toolName = "submit_form",
            permissionType = PermissionType.SUBMIT_FORM,
            targetSite = "https://example.com"
        )
        assertEquals(PermissionDecision.RequiresApproval, decision)
    }

    @Test(expected = IllegalArgumentException::class)
    fun testRejectsStandingGrantForSubmitForm() {
        permissionEngine.createGrant(
            agentType = AgentType.FORM_FILL,
            sitePattern = "https://example.com",
            permissionType = PermissionType.SUBMIT_FORM,
            scope = GrantScope.STANDING
        )
    }

    @Test
    fun testWildcardSitePatternMatching() {
        assertTrue(permissionEngine.matchSitePattern("https://example.com", "https://example.com"))
        assertTrue(permissionEngine.matchSitePattern("*.example.com", "https://sub.example.com"))
        assertFalse(permissionEngine.matchSitePattern("https://example.com", "https://other.com"))
    }
}
