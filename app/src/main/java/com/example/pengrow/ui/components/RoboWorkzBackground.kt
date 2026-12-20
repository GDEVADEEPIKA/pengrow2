package com.example.pengrow.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.unit.dp

private val BaseWhite = Color.White
private val VioletEdge = Color(0xFF7C3AED)
private val GridLineColor = Color(0x092E1065) // ~3.5% barely-visible hairline
private val GridCellSize = 64.dp

/**
 * Radial gradient background with subtle, large 64dp checks grid overlay matching:
 * `linear-gradient(...) 0 0 / 64px 64px, radial-gradient(125% 125% at 50% 90%, #fff 40%, #7c3aed 100%)`
 * Used across pre-template screens (Auth, Welcome/Mode selection).
 * After template selection, each template renders its own background image.
 */
@Composable
fun RoboWorkzBackground(
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit = {},
) {
    Box(modifier = modifier.fillMaxSize().background(BaseWhite).clipToBounds()) {
        Canvas(Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height
            if (w <= 0f || h <= 0f) return@Canvas

            val cx = w * 0.50f
            val cy = h * 0.90f
            val rx = w * 1.25f
            val ry = h * 1.25f

            withTransform({
                translate(left = cx, top = cy)
                scale(scaleX = rx, scaleY = ry, pivot = Offset.Zero)
            }) {
                drawRect(
                    brush = Brush.radialGradient(
                        0.00f to BaseWhite,
                        0.40f to BaseWhite,
                        1.00f to VioletEdge,
                        center = Offset.Zero,
                        radius = 1f
                    ),
                    topLeft = Offset(-2f, -2f),
                    size = Size(4f, 4f)
                )
            }

            // Subtle large 64dp checks / grid overlay
            val step = GridCellSize.toPx()
            val strokeWidth = 1.dp.toPx().coerceAtLeast(1f)
            var x = 0f
            while (x <= w) {
                drawLine(
                    color = GridLineColor,
                    start = Offset(x, 0f),
                    end = Offset(x, h),
                    strokeWidth = strokeWidth
                )
                x += step
            }
            var y = 0f
            while (y <= h) {
                drawLine(
                    color = GridLineColor,
                    start = Offset(0f, y),
                    end = Offset(w, y),
                    strokeWidth = strokeWidth
                )
                y += step
            }
        }
        content()
    }
}
