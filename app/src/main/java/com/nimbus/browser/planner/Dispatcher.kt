package com.nimbus.browser.planner

import com.nimbus.browser.security.PermissionDecision
import com.nimbus.browser.security.PermissionEngine
import com.nimbus.browser.shared.*
import com.nimbus.browser.timeline.TimelineStore
import com.nimbus.browser.agents.ResearchAgent
import com.nimbus.browser.agents.FormFillAgent
import com.nimbus.browser.agents.SummarizerAgent

class Dispatcher(
    private val permissionEngine: PermissionEngine,
    private val timelineStore: TimelineStore,
    private val onApprovalRequired: (ApprovalRequest) -> Unit
) {

    suspend fun executeStep(
        step: PlanStep,
        onStepUpdated: (PlanStep) -> Unit
    ) {
        // 1. Permission check
        val permDecision = permissionEngine.checkPermission(
            agentType = step.agentType,
            toolName = if (step.agentType == AgentType.FORM_FILL) "submit_form" else "read_page",
            permissionType = step.permissionType,
            targetSite = step.targetSite
        )

        when (permDecision) {
            is PermissionDecision.Blocked -> {
                step.status = StepStatus.BLOCKED
                timelineStore.logEvent(
                    eventType = "step_blocked",
                    actor = "system",
                    description = "Step #${step.sequence} BLOCKED: Missing permission scope",
                    taskId = step.taskId,
                    planStepId = step.id
                )
                onStepUpdated(step)
            }
            is PermissionDecision.RequiresApproval -> {
                step.status = StepStatus.AWAITING_APPROVAL
                timelineStore.logEvent(
                    eventType = "approval_requested",
                    actor = "system",
                    description = "Human approval required for irreversible action: ${step.actionDescription}",
                    taskId = step.taskId,
                    planStepId = step.id
                )
                onStepUpdated(step)
                onApprovalRequired(
                    ApprovalRequest(
                        planStepId = step.id,
                        actionSummary = step.actionDescription,
                        agentType = step.agentType,
                        siteOrigin = step.targetSite,
                        dataPayload = step.inputJson
                    )
                )
            }
            is PermissionDecision.Allowed -> {
                runAgent(step, onStepUpdated)
            }
        }
    }

    private suspend fun runAgent(
        step: PlanStep,
        onStepUpdated: (PlanStep) -> Unit
    ) {
        step.status = StepStatus.RUNNING
        onStepUpdated(step)

        try {
            val agent = when (step.agentType) {
                AgentType.RESEARCH -> ResearchAgent(timelineStore)
                AgentType.FORM_FILL -> FormFillAgent(timelineStore)
                AgentType.SUMMARIZER -> SummarizerAgent(timelineStore)
            }

            val inputMap = mapOf(
                "query" to step.actionDescription,
                "site" to step.targetSite
            )

            val output = agent.dispatch(step.taskId, step.id, inputMap)
            step.status = StepStatus.COMPLETED
            step.outputJson = output.toString()
        } catch (e: Exception) {
            step.status = StepStatus.FAILED
            step.errorMessage = e.message
        }
        onStepUpdated(step)
    }

    suspend fun handleApprovalDecision(
        step: PlanStep,
        approved: Boolean,
        onStepUpdated: (PlanStep) -> Unit
    ) {
        if (!approved) {
            step.status = StepStatus.FAILED
            step.errorMessage = "Denied by user"
            timelineStore.logEvent(
                eventType = "approval_denied",
                actor = "user",
                description = "User DENIED action: ${step.actionDescription}",
                taskId = step.taskId,
                planStepId = step.id
            )
            onStepUpdated(step)
            return
        }

        timelineStore.logEvent(
            eventType = "approval_granted",
            actor = "user",
            description = "User APPROVED action: ${step.actionDescription}",
            taskId = step.taskId,
            planStepId = step.id
        )

        runAgent(step, onStepUpdated)
    }
}
