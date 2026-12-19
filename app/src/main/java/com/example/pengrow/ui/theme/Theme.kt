package com.example.pengrow.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// White and lavender theme
private val LavenderColorScheme = lightColorScheme(
    primary = Color(0xFF7C3AED),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFEDE4FF),
    onPrimaryContainer = Color(0xFF2E1065),
    secondary = Color(0xFF8B5CF6),
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFE9DDFB),
    onSecondaryContainer = Color(0xFF3B1A8C),
    background = Color(0xFFF6F0FF),
    onBackground = Color(0xFF2E1065),
    surface = Color(0xF2FFFFFF),
    onSurface = Color(0xFF2E1065),
    surfaceVariant = Color(0xFFEDE4FF),
    onSurfaceVariant = Color(0xFF6B5B95),
    outline = Color(0x80A78BFA),
    error = Color(0xFFDC2626),
    onError = Color.White
)

@Composable
fun PengrowTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = LavenderColorScheme,
        typography = Typography,
        content = content
    )
}
