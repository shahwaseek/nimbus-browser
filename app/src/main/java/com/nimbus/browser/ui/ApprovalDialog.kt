package com.nimbus.browser.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nimbus.browser.shared.ApprovalRequest

@Composable
fun ApprovalDialog(
    request: ApprovalRequest?,
    onDecision: (Boolean) -> Unit
) {
    if (request == null) return

    AlertDialog(
        onDismissRequest = { /* No auto-dismiss on tap outside */ },
        containerColor = Color(0xFF0F172A),
        shape = RoundedCornerShape(16.dp),
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    Icons.Default.Warning,
                    contentDescription = "Warning",
                    tint = Color(0xFFF59E0B),
                    modifier = Modifier.size(24.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Column {
                    Text("Human Approval Required", color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                    Text("Irreversible action requested by AI Agent", color = Color(0xFFF59E0B), fontSize = 11.sp)
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF020617), RoundedCornerShape(8.dp))
                    .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(8.dp))
                    .padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text("Action Summary:", color = Color.Gray, fontSize = 11.sp)
                Text(request.actionSummary, color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)

                Divider(color = Color(0xFF1E293B))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("Agent: ${request.agentType.name}", color = Color(0xFFA5B4FC), fontSize = 11.sp)
                    Text("Origin: ${request.siteOrigin}", color = Color(0xFF34D399), fontSize = 11.sp)
                }

                if (!request.dataPayload.isNullOrBlank()) {
                    Text("Payload:", color = Color.Gray, fontSize = 11.sp)
                    Text(request.dataPayload, color = Color.LightGray, fontSize = 10.sp)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = { onDecision(true) },
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF6366F1)),
                shape = RoundedCornerShape(8.dp)
            ) {
                Text("Approve Action", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            OutlinedButton(
                onClick = { onDecision(false) },
                shape = RoundedCornerShape(8.dp),
                colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFFF87171))
            ) {
                Text("Deny & Cancel", fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }
        }
    )
}
