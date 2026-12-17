package com.example.pengrow.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkVeilColorScheme = darkColorScheme(
    primary = VioletPrimary,
    onPrimary = Color(0xFF120F17),
    primaryContainer = Color(0xFF2E2748),
    onPrimaryContainer = Color(0xFFE0E7FF),
    secondary = VioletPrimaryVariant,
    onSecondary = Color(0xFF120F17),
    secondaryContainer = Color(0xFF29223F),
    onSecondaryContainer = Color(0xFFC7D2FE),
    background = DarkVeilBackground,
    onBackground = TextOffWhite,
    surface = DarkVeilSurface,
    onSurface = TextOffWhite,
    surfaceVariant = DarkVeilSurfaceVariant,
    onSurfaceVariant = TextMuted,
    outline = DarkVeilBorder,
    error = ErrorRed,
    onError = Color(0xFF120F17)
)

@Composable
fun PengrowTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = DarkVeilColorScheme,
        typography = Typography,
        content = content
    )
}
