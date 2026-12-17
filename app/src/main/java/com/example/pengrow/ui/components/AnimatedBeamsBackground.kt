package com.example.pengrow.ui.components

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.LinearEasing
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import kotlin.math.sin
import kotlin.random.Random

private const val BEAM_ANGLE = -35f
private val BASE_COLOR = Color(0xFF0A0A0A)          // bg-neutral-950
private val BEAM_HUES = floatArrayOf(190f, 220f, 260f) // cyan, royal blue, indigo

private class Beam(
    val xFraction: Float,
    val yOffsetFraction: Float,
    val widthDp: Float,
    val hue: Float,
    val speed: Float,        // px per second
    val baseOpacity: Float,
    val phase: Float,
    val pulseSpeed: Float,   // radians per second
)

/**
 * Animated diagonal light-beam background.
 * Put your screen content inside [content]; it renders above the beams.
 *
 * Note: Modifier.blur() is a real blur on Android 12 (API 31)+.
 * On older devices it is a no-op, but the gradient beams still look soft.
 */
@Composable
fun AnimatedBeamsBackground(
    modifier: Modifier = Modifier,
    beamCount: Int = 26,
    content: @Composable BoxScope.() -> Unit = {},
) {
    val beams = remember(beamCount) {
        val rnd = Random(42)
        List(beamCount) { i ->
            Beam(
                xFraction = rnd.nextFloat() * 1.4f - 0.2f,
                yOffsetFraction = rnd.nextFloat(),
                widthDp = 40f + rnd.nextFloat() * 90f,
                hue = BEAM_HUES[i % 3] + (rnd.nextFloat() * 16f - 8f),
                speed = 15f + rnd.nextFloat() * 35f,
                baseOpacity = 0.12f + rnd.nextFloat() * 0.12f,
                phase = rnd.nextFloat() * 6.2832f,
                pulseSpeed = 0.7f + rnd.nextFloat() * 1.2f,
            )
        }
    }

    // Continuous time in seconds, driven by the display frame clock.
    val time by produceState(0f) {
        val start = withFrameNanosCompat()
        while (true) {
            value = (withFrameNanosCompat() - start) / 1_000_000_000f
        }
    }

    // 10-second breathing pulse for the ambient overlay.
    val breathe by rememberInfiniteTransition(label = "breathe").animateFloat(
        initialValue = 0.05f,
        targetValue = 0.30f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 5000, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "breatheAlpha",
    )

    val density = LocalDensity.current

    Box(modifier = modifier.fillMaxSize().background(BASE_COLOR).clipToBounds()) {
        // Outer blur (CSS blur(15px) equivalent)
        Box(Modifier.fillMaxSize().blur(15.dp)) {
            // Inner blur (ctx.filter = blur(35px) equivalent)
            Canvas(Modifier.fillMaxSize().blur(35.dp)) {
                val w = size.width
                val h = size.height
                val length = h * 1.6f
                val cycle = h + length + 400f

                beams.forEach { b ->
                    val bw = with(density) { b.widthDp.dp.toPx() }
                    val x = b.xFraction * w
                    val travelled = time * b.speed + b.yOffsetFraction * cycle
                    val y = h + 200f - (travelled % cycle)

                    val pulse = 0.6f + 0.4f * sin(time * b.pulseSpeed + b.phase)
                    val op = (b.baseOpacity * pulse * 1.6f).coerceIn(0f, 0.5f)

                    val c0 = Color.hsl(b.hue, 0.85f, 0.65f, 0f)
                    val c1 = Color.hsl(b.hue, 0.85f, 0.65f, op)
                    val c2 = Color.hsl(b.hue, 0.85f, 0.65f, (op * 1.3f).coerceAtMost(1f))

                    withTransform({
                        translate(x, y)
                        rotate(BEAM_ANGLE, Offset.Zero)
                    }) {
                        // Fake gaussian glow: stack wider, fainter layers so the edges
                        // feather out softly even where Modifier.blur() is unavailable.
                        val layers = 6
                        for (i in 1..layers) {
                            val f = i / layers.toFloat()          // 0..1
                            val lw = bw * (0.4f + 1.6f * f)       // widest layer = 2x beam
                            val la = (1f - f) * 0.30f + 0.04f     // faint, stays dark
                            val a1 = (op * la).coerceIn(0f, 1f)
                            val a2 = (op * 1.3f * la).coerceIn(0f, 1f)
                            drawRect(
                                brush = Brush.verticalGradient(
                                    0f to c0,
                                    0.2f to c1.copy(alpha = a1),
                                    0.5f to c2.copy(alpha = a2),
                                    0.8f to c1.copy(alpha = a1),
                                    1f to c0,
                                    startY = 0f,
                                    endY = length,
                                ),
                                topLeft = Offset(-lw / 2f, 0f),
                                size = Size(lw, length),
                                blendMode = BlendMode.SrcOver, // normal blend: never blows out to white
                            )
                        }
                    }
                }
            }
        }

        // Breathing deep-navy ambient overlay.
        // (Compose has no backdrop-blur; the heavy blurs above give the same soft finish.)
        Box(
            Modifier
                .fillMaxSize()
                .alpha(breathe)
                .background(Color(0xFF0A143C))
        )

        content()
    }
}

private suspend fun withFrameNanosCompat(): Long =
    androidx.compose.runtime.withFrameNanos { it }
