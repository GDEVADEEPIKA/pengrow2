package com.example.pengrow.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// White and lavender Liquid Glass theme using centralized tokens
private val LavenderColorScheme = lightColorScheme(
    primary = RoyalViolet,
    onPrimary = PureWhite,
    primaryContainer = Color(0xFFEDE4FF),
    onPrimaryContainer = DeepRoyalPurple,
    secondary = Color(0xFF8B5CF6),
    onSecondary = PureWhite,
    secondaryContainer = Color(0xFFE9DDFB),
    onSecondaryContainer = DeepRoyalPurple,
    background = Color(0xFFF6F0FF),
    onBackground = DeepRoyalPurple,
    surface = Color(0xF2FFFFFF),
    onSurface = PurpleCharcoal,
    surfaceVariant = Color(0xFFEDE4FF),
    onSurfaceVariant = MutedPlum,
    outline = Color(0x80A78BFA),
    error = RequiredRed,
    onError = PureWhite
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
