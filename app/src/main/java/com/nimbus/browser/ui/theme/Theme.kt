package com.nimbus.browser.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val NimbusDarkColorScheme = darkColorScheme(
    primary = ElectricIndigo,
    secondary = CyanAccent,
    tertiary = AmberWarning,
    background = ObsidianBackground,
    surface = SlateSurface,
    onPrimary = Color.White,
    onSecondary = Color.White,
    onBackground = Color.White,
    onSurface = Color.White,
    error = CrimsonError
)

@Composable
fun NimbusTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = NimbusDarkColorScheme,
        content = content
    )
}
