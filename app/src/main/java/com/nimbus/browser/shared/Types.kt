package com.nimbus.browser.shared

enum class AgentType {
    RESEARCH, FORM_FILL, SUMMARIZER
}

enum class RiskTier {
    READ_ONLY, REVERSIBLE_WRITE, IRREVERSIBLE
}

enum class PermissionType {
    READ_PAGE, FILL_FORM, CLICK_REVERSIBLE, SUBMIT_FORM, MAKE_PAYMENT, DELETE_DATA, SEND_MESSAGE
}

enum class GrantScope {
    ONE_TIME, SESSION, STANDING
}

enum class TaskStatus {
    PLANNING, AWAITING_APPROVAL, RUNNING, BLOCKED, PAUSED, COMPLETED, FAILED, CANCELLED
}

enum class StepStatus {
    PENDING, RUNNING, BLOCKED, AWAITING_APPROVAL, COMPLETED, FAILED, SKIPPED
}

enum class BrowserMode {
    EXPLORE, ASSIST, EXECUTE
}

data class TabInfo(
    val id: string = java.util.UUID.randomUUID().toString(),
    var url: String = "https://www.google.com",
    var title: String = "New Tab",
    var faviconUrl: String? = null,
    val createdAt: Long = System.currentTimeMillis(),
    var lastActiveAt: Long = System.currentTimeMillis(),
    var isPinned: Boolean = false,
    var isActive: Boolean = false
)

data class PlanStep(
    val id: String = java.util.UUID.randomUUID().toString(),
    val taskId: String,
    val sequence: Int,
    val agentType: AgentType,
    val actionDescription: String,
    val riskTier: RiskTier,
    val targetSite: String,
    val permissionType: PermissionType,
    var status: StepStatus = StepStatus.PENDING,
    val inputJson: String? = null,
    var outputJson: String? = null,
    var errorMessage: String? = null
)

data class PermissionGrant(
    val id: String = java.util.UUID.randomUUID().toString(),
    val agentType: AgentType,
    val sitePattern: String,
    val permissionType: PermissionType,
    val scope: GrantScope,
    val grantedAt: Long = System.currentTimeMillis(),
    var expiresAt: Long? = null,
    var revokedAt: Long? = null
)

data class TimelineEvent(
    val id: String = java.util.UUID.randomUUID().toString(),
    val taskId: String? = null,
    val planStepId: String? = null,
    val eventType: String,
    val actor: String,
    val description: String,
    val metadataJson: String? = null,
    val timestamp: Long = System.currentTimeMillis()
)

data class ApprovalRequest(
    val planStepId: String,
    val actionSummary: String,
    val agentType: AgentType,
    val siteOrigin: String,
    val dataPayload: String? = null
)
