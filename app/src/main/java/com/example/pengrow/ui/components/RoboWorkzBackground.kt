package com.example.pengrow.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.withTransform
import kotlin.math.sin
import kotlin.random.Random

private val BaseColor = Color(0xFF0A0314)
private val Violet = Color(0xFF8B3DFF)
private val Magenta = Color(0xFFC04BFF)

/**
 * Background that matches the roboworkz.in website: near-black violet with
 * glowing purple light streaks sweeping diagonally and a few twinkling stars.
 * Same signature as the old AnimatedBeamsBackground so it is a drop-in replacement.
 */
@Composable
fun RoboWorkzBackground(
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit = {},
) {
    val stars = remember {
        val r = Random(7)
        List(38) { Triple(r.nextFloat(), r.nextFloat(), r.nextFloat()) }
    }
    val time by produceState(0f) {
        val start = androidx.compose.runtime.withFrameNanos { it }
        while (true) value = (androidx.compose.runtime.withFrameNanos { it } - start) / 1_000_000_000f
    }

    Box(modifier = modifier.fillMaxSize().background(BaseColor).clipToBounds()) {
        Canvas(Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // soft violet glow, lower right + top left
            drawRect(
                Brush.radialGradient(
                    listOf(Violet.copy(alpha = 0.34f), Color.Transparent),
                    center = Offset(w * 0.85f, h * 0.78f), radius = w * 1.05f
                )
            )
            drawRect(
                Brush.radialGradient(
                    listOf(Color(0xFF5B1FD1).copy(alpha = 0.26f), Color.Transparent),
                    center = Offset(w * 0.05f, h * 0.05f), radius = w * 0.9f
                )
            )

            // diagonal light streaks (gently drifting / pulsing)
            val streaks = listOf(
                Triple(0.18f, 150f, 0.55f), Triple(0.42f, 90f, 0.40f),
                Triple(0.66f, 190f, 0.50f), Triple(0.9f, 110f, 0.35f)
            )
            streaks.forEachIndexed { i, (yf, thick, a) ->
                val drift = sin(time * 0.35f + i * 1.7f) * w * 0.05f
                val pulse = 0.75f + 0.25f * sin(time * 0.8f + i)
                withTransform({
                    translate(drift, h * yf)
                    rotate(-24f, Offset(w / 2f, 0f))
                }) {
                    drawRect(
                        brush = Brush.verticalGradient(
                            0f to Color.Transparent,
                            0.5f to (if (i % 2 == 0) Violet else Magenta).copy(alpha = a * pulse * 0.55f),
                            1f to Color.Transparent,
                            startY = -thick, endY = thick
                        ),
                        topLeft = Offset(-w * 0.4f, -thick),
                        size = Size(w * 1.8f, thick * 2f)
                    )
                    // thin bright core
                    drawRect(
                        brush = Brush.verticalGradient(
                            0f to Color.Transparent,
                            0.5f to Color.White.copy(alpha = 0.16f * pulse),
                            1f to Color.Transparent,
                            startY = -6f, endY = 6f
                        ),
                        topLeft = Offset(-w * 0.4f, -6f),
                        size = Size(w * 1.8f, 12f)
                    )
                }
            }

            // twinkling stars
            stars.forEachIndexed { i, (sx, sy, sz) ->
                val tw = 0.35f + 0.65f * (0.5f + 0.5f * sin(time * (0.8f + sz) + i))
                drawCircle(
                    Color(0xFFD9B8FF).copy(alpha = 0.55f * tw),
                    radius = 1.2f + sz * 2.2f,
                    center = Offset(sx * w, sy * h)
                )
            }
        }
        content()
    }
}
