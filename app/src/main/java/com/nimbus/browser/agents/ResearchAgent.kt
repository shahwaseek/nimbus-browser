package com.nimbus.browser.agents

import com.nimbus.browser.shared.AgentType
import com.nimbus.browser.timeline.TimelineStore

class ResearchAgent(timelineStore: TimelineStore) : BaseAgent(AgentType.RESEARCH, timelineStore) {

    override suspend fun executeStep(
        taskId: String,
        stepId: String,
        inputData: Map<String, Any>
    ): Map<String, Any> {
        val query = inputData["query"] as? String ?: "search query"
        val site = inputData["site"] as? String ?: "https://www.google.com"

        return mapOf(
            "summary" to "Synthesized mobile research findings for \"$query\" across sources.",
            "sources" to listOf(site),
            "query" to query
        )
    }
}
