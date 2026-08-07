package com.nimbus.browser.agents

import com.nimbus.browser.shared.AgentType
import com.nimbus.browser.timeline.TimelineStore

class SummarizerAgent(timelineStore: TimelineStore) : BaseAgent(AgentType.SUMMARIZER, timelineStore) {

    override suspend fun executeStep(
        taskId: String,
        stepId: String,
        inputData: Map<String, Any>
    ): Map<String, Any> {
        val site = inputData["site"] as? String ?: "https://example.com"
        val text = inputData["text"] as? String ?: "Page content..."

        return mapOf(
            "summary" to "Concise mobile summary of $site: Key insights extracted locally.",
            "targetSite" to site
        )
    }
}
