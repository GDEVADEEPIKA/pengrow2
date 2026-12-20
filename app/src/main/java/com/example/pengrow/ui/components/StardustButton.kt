package com.example.pengrow.ui.components

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

enum class StardustButtonVariant {
    Primary,
    Outlined,
    Danger
}

private val PillShape = RoundedCornerShape(100.dp)

/**
 * Native Jetpack Compose pearl / stardust glossy glass-pill button, matching
 * web-preview's `components/ui/stardust-button.tsx`. Keeps Pengrow's existing
 * violet (Primary), lavender-outlined (Outlined), and red (Danger) colors.
 */
@Composable
fun StardustButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    variant: StardustButtonVariant = StardustButtonVariant.Primary,
    enabled: Boolean = true,
    height: Dp = 52.dp,
    content: @Composable BoxScope.() -> Unit
) {
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()

    val pressOffset by animateDpAsState(
        targetValue = if (pressed && enabled) 2.dp else 0.dp,
        animationSpec = tween(durationMillis = 110),
        label = "StardustPressOffset"
    )
    val shadowElevation by animateDpAsState(
        targetValue = when {
            !enabled -> 0.dp
            pressed -> 4.dp
            variant == StardustButtonVariant.Primary -> 12.dp
            else -> 8.dp
        },
        animationSpec = tween(durationMillis = 120),
        label = "StardustShadow"
    )
    val sheenAlpha by animateFloatAsState(
        targetValue = if (pressed) 0.55f else 1f,
        animationSpec = tween(durationMillis = 120),
        label = "StardustSheen"
    )

    val shape = if (variant == StardustButtonVariant.Danger) {
        RoundedCornerShape(20.dp)
    } else {
        PillShape
    }

    val backgroundBrush = when {
        !enabled -> Brush.horizontalGradient(
            listOf(Color(0x408B5CF6), Color(0x407C3AED))
        )
        variant == StardustButtonVariant.Primary -> Brush.horizontalGradient(
            listOf(Color(0xFF8B5CF6), Color(0xFF7C3AED), Color(0xFF6F45C8))
        )
        variant == StardustButtonVariant.Outlined -> Brush.verticalGradient(
            listOf(Color(0xCCFFFFFF), Color(0xB3FFFFFF))
        )
        else -> Brush.verticalGradient(
            listOf(Color(0xC7FFF5F5), Color(0x8AFEE2E2), Color(0xB8FFECEC))
        )
    }

    val borderColor = when {
        !enabled -> Color.Transparent
        variant == StardustButtonVariant.Primary -> Color(0x40FFFFFF)
        variant == StardustButtonVariant.Outlined -> Color(0xFF7C3AED)
        else -> Color(0xE0FFFFFF)
    }

    val borderWidth = if (variant == StardustButtonVariant.Outlined) 1.5.dp else 1.25.dp

    val contentColor = when {
        !enabled -> Color(0xB8FFFFFF)
        variant == StardustButtonVariant.Primary -> Color.White
        variant == StardustButtonVariant.Outlined -> Color(0xFF5B21B6)
        else -> Color(0xFFC81E1E)
    }

    val spotColor = when (variant) {
        StardustButtonVariant.Primary -> Color(0x807C3AED)
        StardustButtonVariant.Outlined -> Color(0x407C3AED)
        StardustButtonVariant.Danger -> Color(0x40EF4444)
    }

    val domeTint = when (variant) {
        StardustButtonVariant.Primary -> Color.White.copy(alpha = 0.16f * sheenAlpha)
        StardustButtonVariant.Outlined -> Color(0xFFA78BFA).copy(alpha = 0.14f * sheenAlpha)
        StardustButtonVariant.Danger -> Color(0xFFEF4444).copy(alpha = 0.10f * sheenAlpha)
    }

    val rimColor = when (variant) {
        StardustButtonVariant.Primary -> Color(0xFF2E1065).copy(alpha = 0.35f)
        StardustButtonVariant.Outlined -> Color(0xFF7C3AED).copy(alpha = 0.16f)
        StardustButtonVariant.Danger -> Color(0xFFB91C1C).copy(alpha = 0.16f)
    }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(height)
            .offset(y = pressOffset)
            .shadow(
                elevation = shadowElevation,
                shape = shape,
                ambientColor = spotColor,
                spotColor = spotColor
            )
            .clip(shape)
            .background(brush = backgroundBrush, shape = shape)
            .then(
                if (borderColor != Color.Transparent) {
                    Modifier.border(borderWidth, borderColor, shape)
                } else {
                    Modifier
                }
            )
            .clickable(
                enabled = enabled,
                role = Role.Button,
                interactionSource = interactionSource,
                indication = null,
                onClick = onClick
            ),
        contentAlignment = Alignment.Center
    ) {
        if (enabled) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val w = size.width
                val h = size.height
                val corner = if (variant == StardustButtonVariant.Danger) 20.dp.toPx() else h / 2f
                val radius = CornerRadius(corner, corner)

                // Soft curved inner glass dome (matches .pearl-btn__wrap::before)
                drawOval(
                    color = domeTint,
                    topLeft = Offset(-w * 0.15f, -h * 1.05f),
                    size = Size(w * 1.30f, h * 1.75f)
                )

                // Upper specular highlight (matches .pearl-btn__wrap::after)
                drawRoundRect(
                    brush = Brush.verticalGradient(
                        0f to Color.White.copy(alpha = 0.32f * sheenAlpha),
                        0.6f to Color.White.copy(alpha = 0.04f * sheenAlpha),
                        1f to Color.Transparent,
                        startY = h * 0.08f,
                        endY = h * 0.56f
                    ),
                    topLeft = Offset(w * 0.06f, h * 0.08f),
                    size = Size(w * 0.88f, h * 0.46f),
                    cornerRadius = CornerRadius(h * 0.46f, h * 0.46f)
                )

                // Subtle inner bottom rim bevel
                drawRoundRect(
                    brush = Brush.verticalGradient(
                        0f to Color.Transparent,
                        0.72f to Color.Transparent,
                        1f to rimColor,
                        startY = 0f,
                        endY = h
                    ),
                    topLeft = Offset.Zero,
                    size = size,
                    cornerRadius = radius
                )

                // Crisp delicate inner white edge highlight
                drawRoundRect(
                    color = Color.White.copy(alpha = 0.28f * sheenAlpha),
                    topLeft = Offset(1.dp.toPx(), 1.dp.toPx()),
                    size = Size(w - 2.dp.toPx(), h - 2.dp.toPx()),
                    cornerRadius = radius,
                    style = Stroke(width = 1.dp.toPx())
                )
            }
        }

        CompositionLocalProvider(LocalContentColor provides contentColor) {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center,
                content = content
            )
        }
    }
}
