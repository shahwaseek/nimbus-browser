package com.nimbus.browser

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import com.nimbus.browser.security.GrantsStore
import com.nimbus.browser.security.PermissionEngine
import com.nimbus.browser.timeline.TimelineStore
import com.nimbus.browser.ui.BrowserScreen

class MainActivity : ComponentActivity() {

    private val grantsStore = GrantsStore()
    private val permissionEngine = PermissionEngine(grantsStore)
    private val timelineStore = TimelineStore()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            Surface(
                modifier = Modifier.fillMaxSize(),
                color = Color(0xFF020617)
            ) {
                BrowserScreen(
                    permissionEngine = permissionEngine,
                    grantsStore = grantsStore,
                    timelineStore = timelineStore
                )
            }
        }
    }
}
