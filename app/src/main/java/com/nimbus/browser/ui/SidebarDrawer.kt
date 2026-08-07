package com.nimbus.browser.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nimbus.browser.security.GrantsStore
import com.nimbus.browser.shared.*
import com.nimbus.browser.timeline.TimelineStore

@Composable
fun SidebarDrawer(
    mode: BrowserMode,
    monthlySpend: Double,
    timelineStore: TimelineStore,
    grantsStore: GrantsStore,
    activePlanSteps: List<PlanStep>,
    onStartGoal: (String) -> Unit,
    onRevokeGrant: (String) -> Unit
) {
    var selectedTab by remember { mutableStateOf(0) } // 0: AI Workspace, 1: Timeline, 2: Permissions
    var goalText by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .fillMaxHeight(0.65f)
            .background(Color(0xFF020617))
            .padding(12.dp)
    ) {
        // Sub-nav & Cost Meter
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                modifier = Modifier
                    .background(Color(0xFF0F172A), RoundedCornerShape(8.dp))
                    .padding(2.dp)
            ) {
                TabButton("AI Workspace", selectedTab == 0) { selectedTab = 0 }
                TabButton("Timeline", selectedTab == 1) { selectedTab = 1 }
                TabButton("Permissions", selectedTab == 2) { selectedTab = 2 }
            }

            // Cost Meter
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .background(Color(0xFF0F172A), RoundedCornerShape(6.dp))
                    .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(6.dp))
                    .padding(horizontal = 8.dp, vertical = 4.dp)
            ) {
                Icon(Icons.Default.AttachMoney, contentDescription = "Cost", tint = Color(0xFF34D399), modifier = Modifier.size(12.dp))
                Text("$${String.format("%.2f", monthlySpend)}/$30", color = Color.LightGray, fontSize = 10.sp, fontWeight = FontWeight.Bold)
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        when (selectedTab) {
            0 -> {
                // AI Workspace
                Column(modifier = Modifier.weight(1f)) {
                    // Goal Input Form
                    if (mode != BrowserMode.EXPLORE) {
                        OutlinedTextField(
                            value = goalText,
                            onValueChange = { goalText = it },
                            placeholder = { Text("State your goal (e.g. 'Find flight deals to Tokyo')", color = Color.Gray, fontSize = 12.sp) },
                            modifier = Modifier.fillMaxWidth(),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = Color(0xFF6366F1),
                                unfocusedBorderColor = Color(0xFF1E293B),
                                focusedTextColor = Color.White,
                                unfocusedTextColor = Color.White
                            )
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Button(
                            onClick = {
                                if (goalText.isNotBlank()) {
                                    onStartGoal(goalText)
                                }
                            },
                            modifier = Modifier.align(Alignment.End),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF6366F1))
                        ) {
                            Icon(Icons.Default.PlayArrow, contentDescription = "Run", modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(if (mode == BrowserMode.EXECUTE) "Plan & Execute" else "Ask Assist", fontSize = 12.sp)
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Plan Steps
                    Text("Execution Plan", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.padding(top = 6.dp)) {
                        items(activePlanSteps) { step ->
                            PlanStepCard(step)
                        }
                    }
                }
            }
            1 -> {
                // Timeline
                Text("Execution Timeline Audit Log", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                val events = remember { timelineStore.getEvents() }
                LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.padding(top = 6.dp)) {
                    items(events) { evt ->
                        TimelineEventCard(evt)
                    }
                }
            }
            2 -> {
                // Permissions
                Text("Active Permission Scopes", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                val grants = remember { grantsStore.getActiveGrants() }
                LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.padding(top = 6.dp)) {
                    items(grants) { grant ->
                        PermissionGrantCard(grant, onRevoke = onRevokeGrant)
                    }
                }
            }
        }
    }
}

@Composable
fun TabButton(text: String, isSelected: Boolean, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .clickable(onClick = onClick)
            .background(if (isSelected) Color(0xFF6366F1) else Color.Transparent, RoundedCornerShape(6.dp))
            .padding(horizontal = 8.dp, vertical = 4.dp)
    ) {
        Text(text, fontSize = 11.sp, color = if (isSelected) Color.White else Color.Gray, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
fun PlanStepCard(step: PlanStep) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(Color(0xFF0F172A), RoundedCornerShape(8.dp))
            .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(8.dp))
            .padding(10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text("#${step.sequence} [${step.agentType.name}]", color = Color(0xFFA5B4FC), fontSize = 11.sp, fontWeight = FontWeight.Bold)
            Text(step.actionDescription, color = Color.White, fontSize = 12.sp)
        }
        Text(step.status.name, color = if (step.riskTier == RiskTier.IRREVERSIBLE) Color(0xFFF59E0B) else Color(0xFF34D399), fontSize = 10.sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
fun TimelineEventCard(evt: TimelineEvent) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(Color(0xFF0F172A), RoundedCornerShape(6.dp))
            .padding(8.dp)
    ) {
        Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
            Text(evt.actor.uppercase(), color = Color(0xFF818CF8), fontSize = 10.sp, fontWeight = FontWeight.Bold)
            Text(evt.eventType, color = Color.Gray, fontSize = 9.sp)
        }
        Text(evt.description, color = Color.White, fontSize = 11.sp)
    }
}

@Composable
fun PermissionGrantCard(grant: PermissionGrant, onRevoke: (String) -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(Color(0xFF0F172A), RoundedCornerShape(6.dp))
            .padding(8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column {
            Text(grant.sitePattern, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
            Text("${grant.agentType.name} • ${grant.permissionType.name}", color = Color(0xFF34D399), fontSize = 10.sp)
        }
        TextButton(onClick = { onRevoke(grant.id) }) {
            Text("Revoke", color = Color(0xFFF87171), fontSize = 11.sp)
        }
    }
}
