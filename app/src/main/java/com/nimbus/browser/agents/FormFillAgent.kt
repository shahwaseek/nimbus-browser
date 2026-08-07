package com.nimbus.browser.agents

import com.nimbus.browser.shared.AgentType
import com.nimbus.browser.timeline.TimelineStore

class FormFillAgent(timelineStore: TimelineStore) : BaseAgent(AgentType.FORM_FILL, timelineStore) {

    override suspend fun executeStep(
        taskId: String,
        stepId: String,
        inputData: Map<String, Any>
    ): Map<String, Any> {
        val site = inputData["site"] as? String ?: "https://example.com"
        val fields = inputData["fields"] as? Map<String, String> ?: emptyMap()

        return mapOf(
            "filledFields" to fields.keys.toList(),
            "targetSite" to site,
            "status" to "filled_unsubmitted"
        )
    }
}
