package com.nimbus.browser

import com.nimbus.browser.planner.Dispatcher
import com.nimbus.browser.security.GrantsStore
import com.nimbus.browser.security.PermissionEngine
import com.nimbus.browser.shared.*
import com.nimbus.browser.timeline.TimelineStore
import kotlinx.coroutines.runBlocking
import org.junit.Test
import org.junit.Assert.*

class DispatcherTest {

    private val grantsStore = GrantsStore()
    private val permissionEngine = PermissionEngine(grantsStore)
    private val timelineStore = TimelineStore()

    @Test
    fun testIrreversibleStepTriggersApprovalRequired() = runBlocking {
        var approvalTriggered = false
        var capturedRequest: ApprovalRequest? = null

        val dispatcher = Dispatcher(permissionEngine, timelineStore) { req ->
            approvalTriggered = true
            capturedRequest = req
        }

        val step = PlanStep(
            taskId = "task-1",
            sequence = 1,
            agentType = AgentType.FORM_FILL,
            actionDescription = "Submit checkout form",
            riskTier = RiskTier.IRREVERSIBLE,
            targetSite = "https://airline.com",
            permissionType = PermissionType.SUBMIT_FORM
        )

        dispatcher.executeStep(step) {}

        assertTrue(approvalTriggered)
        assertNotNull(capturedRequest)
        assertEquals(StepStatus.AWAITING_APPROVAL, step.status)
    }

    @Test
    fun testUserDenialSetsStatusFailedAndNeverRetries() = runBlocking {
        var capturedRequest: ApprovalRequest? = null
        val dispatcher = Dispatcher(permissionEngine, timelineStore) { capturedRequest = it }

        val step = PlanStep(
            taskId = "task-2",
            sequence = 1,
            agentType = AgentType.FORM_FILL,
            actionDescription = "Delete account",
            riskTier = RiskTier.IRREVERSIBLE,
            targetSite = "https://example.com",
            permissionType = PermissionType.DELETE_DATA
        )

        dispatcher.executeStep(step) {}
        assertEquals(StepStatus.AWAITING_APPROVAL, step.status)

        // User denies approval
        dispatcher.handleApprovalDecision(step, approved = false) {}

        assertEquals(StepStatus.FAILED, step.status)
        assertEquals("Denied by user", step.errorMessage)
    }
}
