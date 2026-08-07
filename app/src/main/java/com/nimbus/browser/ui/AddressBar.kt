package com.nimbus.browser.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nimbus.browser.shared.BrowserMode

@Composable
fun AddressBar(
    currentUrl: String,
    currentMode: BrowserMode,
    onNavigate: (String) -> Unit,
    onModeChange: (BrowserMode) -> Unit,
    onToggleDrawer: () -> Unit,
    onBack: () -> Unit,
    onForward: () -> Unit,
    onReload: () -> Unit
) {
    var urlText by remember(currentUrl) { mutableStateOf(currentUrl) }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(Color(0xFF020617))
            .padding(horizontal = 8.dp, vertical = 6.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack, modifier = Modifier.size(36.dp)) {
                Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = Color.LightGray)
            }
            IconButton(onClick = onForward, modifier = Modifier.size(36.dp)) {
                Icon(Icons.Default.ArrowForward, contentDescription = "Forward", tint = Color.LightGray)
            }
            IconButton(onClick = onReload, modifier = Modifier.size(36.dp)) {
                Icon(Icons.Default.Refresh, contentDescription = "Reload", tint = Color.LightGray)
            }

            // URL Bar
            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(36.dp)
                    .background(Color(0xFF0F172A), RoundedCornerShape(8.dp))
                    .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(8.dp))
                    .padding(horizontal = 8.dp),
                contentAlignment = Alignment.CenterStart
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        Icons.Default.Lock,
                        contentDescription = "Secure",
                        tint = Color(0xFF34D399),
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    BasicTextField(
                        value = urlText,
                        onValueChange = { urlText = it },
                        textStyle = TextStyle(color = Color.White, fontSize = 12.sp),
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Go),
                        keyboardActions = KeyboardActions(onGo = { onNavigate(urlText) }),
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            Spacer(modifier = Modifier.width(6.dp))

            // Sidebar Drawer Toggle
            IconButton(
                onClick = onToggleDrawer,
                modifier = Modifier
                    .size(36.dp)
                    .background(Color(0xFF6366F1).copy(alpha = 0.2f), RoundedCornerShape(8.dp))
            ) {
                Icon(Icons.Default.AutoAwesome, contentDescription = "AI Sidebar", tint = Color(0xFF818CF8))
            }
        }

        // Mode Switcher Chips
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 6.dp),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            ModeChip("Explore", currentMode == BrowserMode.EXPLORE, Color(0xFF22D3EE)) {
                onModeChange(BrowserMode.EXPLORE)
            }
            ModeChip("Assist", currentMode == BrowserMode.ASSIST, Color(0xFFA5B4FC)) {
                onModeChange(BrowserMode.ASSIST)
            }
            ModeChip("Execute", currentMode == BrowserMode.EXECUTE, Color(0xFFFCD34D)) {
                onModeChange(BrowserMode.EXECUTE)
            }
        }
    }
}

@Composable
fun ModeChip(label: String, isSelected: Boolean, color: Color, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .clickable(onClick = onClick)
            .background(
                if (isSelected) color.copy(alpha = 0.25f) else Color(0xFF0F172A),
                RoundedCornerShape(16.dp)
            )
            .border(
                1.dp,
                if (isSelected) color else Color(0xFF1E293B),
                RoundedCornerShape(16.dp)
            )
            .padding(horizontal = 14.dp, vertical = 4.dp)
    ) {
        Text(
            text = label,
            fontSize = 11.sp,
            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
            color = if (isSelected) Color.White else Color.Gray
        )
    }
}
