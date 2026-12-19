package com.example.pengrow.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import kotlin.math.sin

private val BaseColor = Color(0xFFF6F0FF)      // near-white lavender
private val DeepLavender = Color(0xFFB07FE0)   // top-left glow
private val SoftLavender = Color(0xFFC9A9F2)   // right-hand glow

/**
 * Soft white and lavender background: a deeper purple glow in the top-left,
 * a lighter one on the right, fading to white at the bottom-left.
 * The glows drift very slowly so the screen feels alive without distracting.
 * Same signature as before, so it is a drop-in replacement.
 */
@Composable
fun RoboWorkzBackground(
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit = {},
) {
    val time by produceState(0f) {
        val start = androidx.compose.runtime.withFrameNanos { it }
        while (true) value = (androidx.compose.runtime.withFrameNanos { it } - start) / 1_000_000_000f
    }

    Box(modifier = modifier.fillMaxSize().background(BaseColor).clipToBounds()) {
        Canvas(Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height
            val dx = sin(time * 0.25f) * w * 0.04f
            val dy = sin(time * 0.20f + 1.3f) * h * 0.02f

            // deeper lavender, top-left
            drawRect(
                Brush.radialGradient(
                    listOf(DeepLavender.copy(alpha = 0.85f), Color.Transparent),
                    center = Offset(w * 0.10f + dx, h * 0.02f + dy), radius = w * 1.15f
                )
            )
            // medium lavender, right of centre
            drawRect(
                Brush.radialGradient(
                    listOf(SoftLavender.copy(alpha = 0.80f), Color.Transparent),
                    center = Offset(w * 0.88f - dx, h * 0.50f - dy), radius = w * 0.85f
                )
            )
            // white wash, bottom-left
            drawRect(
                Brush.radialGradient(
                    listOf(Color.White.copy(alpha = 0.95f), Color.Transparent),
                    center = Offset(w * 0.0f + dx, h * 1.0f), radius = w * 1.0f
                )
            )
            // white fade on the far right edge
            drawRect(
                Brush.horizontalGradient(
                    0.75f to Color.Transparent,
                    1f to Color.White.copy(alpha = 0.55f)
                )
            )
        }
        content()
    }
}
