package com.nimbus.browser.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import com.nimbus.browser.security.GrantsStore
import com.nimbus.browser.security.PermissionEngine
import com.nimbus.browser.shared.*
import com.nimbus.browser.timeline.TimelineStore
import com.nimbus.browser.planner.Dispatcher
import kotlinx.coroutines.launch

@Composable
fun BrowserScreen(
    permissionEngine: PermissionEngine,
    grantsStore: GrantsStore,
    timelineStore: TimelineStore
) {
    var currentUrl by remember { mutableStateOf("https://www.google.com") }
    var currentTitle by remember { mutableStateOf("Google") }
    var currentMode by remember { mutableStateOf(BrowserMode.EXECUTE) }
    var isDrawerOpen by remember { mutableStateOf(false) }

    var pendingApprovalRequest by remember { mutableStateOf<ApprovalRequest?>(null) }
    var activePlanSteps by remember { mutableStateOf<List<PlanStep>>(emptyList()) }

    val coroutineScope = rememberCoroutineScope()
    val dispatcher = remember {
        Dispatcher(permissionEngine, timelineStore) { req ->
            pendingApprovalRequest = req
        }
    }

    Scaffold(
        topBar = {
            AddressBar(
                currentUrl = currentUrl,
                currentMode = currentMode,
                onNavigate = { newUrl ->
                    currentUrl = if (!newUrl.startsWith("http://") && !newUrl.startsWith("https://")) {
                        "https://www.google.com/search?q=$newUrl"
                    } else newUrl
                },
                onModeChange = { currentMode = it },
                onToggleDrawer = { isDrawerOpen = !isDrawerOpen },
                onBack = {},
                onForward = {},
                onReload = {}
            )
        },
        bottomBar = {
            if (isDrawerOpen) {
                SidebarDrawer(
                    mode = currentMode,
                    monthlySpend = 1.45,
                    timelineStore = timelineStore,
                    grantsStore = grantsStore,
                    activePlanSteps = activePlanSteps,
                    onStartGoal = { goal ->
                        val taskId = java.util.UUID.randomUUID().toString()
                        val step1 = PlanStep(
                            taskId = taskId,
                            sequence = 1,
                            agentType = AgentType.RESEARCH,
                            actionDescription = "Research open web for: $goal",
                            riskTier = RiskTier.READ_ONLY,
                            targetSite = currentUrl,
                            permissionType = PermissionType.READ_PAGE
                        )
                        val step2 = PlanStep(
                            taskId = taskId,
                            sequence = 2,
                            agentType = AgentType.FORM_FILL,
                            actionDescription = "Submit search findings",
                            riskTier = RiskTier.IRREVERSIBLE,
                            targetSite = currentUrl,
                            permissionType = PermissionType.SUBMIT_FORM
                        )

                        activePlanSteps = listOf(step1, step2)

                        coroutineScope.launch {
                            dispatcher.executeStep(step1) { updated ->
                                activePlanSteps = activePlanSteps.map { if (it.id == updated.id) updated else it }
                            }
                            dispatcher.executeStep(step2) { updated ->
                                activePlanSteps = activePlanSteps.map { if (it.id == updated.id) updated else it }
                            }
                        }
                    },
                    onRevokeGrant = { grantId ->
                        grantsStore.revokeGrant(grantId)
                    }
                )
            }
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            NimbusWebView(
                url = currentUrl,
                onTitleReceived = { currentTitle = it },
                onUrlChanged = { currentUrl = it }
            )
        }
    }

    // Approval Dialog for Irreversible Actions
    ApprovalDialog(
        request = pendingApprovalRequest,
        onDecision = { approved ->
            val req = pendingApprovalRequest
            pendingApprovalRequest = null
            if (req != null) {
                val step = activePlanSteps.firstOrNull { it.id == req.planStepId }
                if (step != null) {
                    coroutineScope.launch {
                        dispatcher.handleApprovalDecision(step, approved) { updated ->
                            activePlanSteps = activePlanSteps.map { if (it.id == updated.id) updated else it }
                        }
                    }
                }
            }
        }
    )
}
