package com.nimbus.browser.agents

import com.nimbus.browser.shared.*
import com.nimbus.browser.timeline.TimelineStore

abstract class BaseAgent(val agentType: AgentType, protected val timelineStore: TimelineStore) {
    var status: StepStatus = StepStatus.PENDING

    suspend fun dispatch(taskId: String, stepId: String, inputData: Map<String, Any>): Map<String, Any> {
        status = StepStatus.RUNNING

        timelineStore.logEvent(
            eventType = "step_started",
            actor = "agent",
            description = "[${agentType.name}] Started step execution",
            taskId = taskId,
            planStepId = stepId
        )

        try {
            val result = executeStep(taskId, stepId, inputData)
            status = StepStatus.COMPLETED

            timelineStore.logEvent(
                eventType = "step_completed",
                actor = "agent",
                description = "[${agentType.name}] Step completed successfully",
                taskId = taskId,
                planStepId = stepId
            )

            return result
        } catch (e: Exception) {
            status = StepStatus.FAILED

            timelineStore.logEvent(
                eventType = "step_failed",
                actor = "agent",
                description = "[${agentType.name}] Step failed: ${e.message}",
                taskId = taskId,
                planStepId = stepId
            )

            throw e
        }
    }

    protected abstract suspend fun executeStep(
        taskId: String,
        stepId: String,
        inputData: Map<String, Any>
    ): Map<String, Any>
}
