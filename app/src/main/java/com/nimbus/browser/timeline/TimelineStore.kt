package com.nimbus.browser.timeline

import com.nimbus.browser.shared.TimelineEvent
import java.util.concurrent.CopyOnWriteArrayList

class TimelineStore {
    private val events = CopyOnWriteArrayList<TimelineEvent>()

    fun logEvent(
        eventType: String,
        actor: String,
        description: String,
        taskId: String? = null,
        planStepId: String? = null,
        metadataJson: String? = null
    ): TimelineEvent {
        val event = TimelineEvent(
            taskId = taskId,
            planStepId = planStepId,
            eventType = eventType,
            actor = actor,
            description = description,
            metadataJson = metadataJson
        )
        events.add(0, event) // Latest first
        return event
    }

    fun getEvents(taskId: String? = null): List<TimelineEvent> {
        return if (taskId != null) {
            events.filter { it.taskId == taskId }
        } else {
            events.toList()
        }
    }
}
