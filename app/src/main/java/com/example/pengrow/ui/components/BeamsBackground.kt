package com.example.pengrow.ui.components

import android.content.Context
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Shader
import android.os.SystemClock
import android.view.View
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.viewinterop.AndroidView
import kotlin.math.PI
import kotlin.math.sin
import kotlin.random.Random

@Composable
fun BeamsBackground(
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit
) {
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFF0A0A0A))
    ) {
        AndroidView(
            factory = { context -> BeamsView(context) },
            modifier = Modifier.fillMaxSize()
        )

        // Dark translucent ambient layer
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0x16080D20))
        )

        content()
    }
}

private class BeamsView(context: Context) : View(context) {
    private data class Beam(
        var x: Float,
        var y: Float,
        val width: Float,
        val length: Float,
        val angle: Float,
        val speed: Float,
        val opacity: Float,
        val hue: Float,
        var phase: Float,
        val pulseSpeed: Float
    )

    private val random = Random(SystemClock.uptimeMillis())
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val beams = mutableListOf<Beam>()
    private var lastFrameTime = 0L

    init {
        setLayerType(LAYER_TYPE_SOFTWARE, null)
    }

    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
        super.onSizeChanged(w, h, oldw, oldh)
        beams.clear()

        repeat(28) {
            beams += createBeam(w.toFloat(), h.toFloat())
        }
    }

    private fun createBeam(w: Float, h: Float): Beam = Beam(
        x = random.nextFloat() * w * 1.5f - w * 0.25f,
        y = random.nextFloat() * h * 1.5f - h * 0.25f,
        width = 35f + random.nextFloat() * 65f,
        length = h * 2.5f,
        angle = -35f + random.nextFloat() * 10f,
        speed = 24f + random.nextFloat() * 45f, // pixels per second
        opacity = 0.10f + random.nextFloat() * 0.14f,
        hue = 190f + random.nextFloat() * 70f,
        phase = random.nextFloat() * (2f * PI.toFloat()),
        pulseSpeed = 0.8f + random.nextFloat() * 1.2f
    )

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)

        val now = SystemClock.uptimeMillis()
        val deltaSeconds = if (lastFrameTime == 0L) {
            0f
        } else {
            ((now - lastFrameTime) / 1000f).coerceAtMost(0.05f)
        }
        lastFrameTime = now

        beams.forEach { beam ->
            beam.y -= beam.speed * deltaSeconds
            beam.phase += beam.pulseSpeed * deltaSeconds

            if (beam.y + beam.length < -height) {
                beam.y = height + random.nextFloat() * 200f
                beam.x = random.nextFloat() * width
            }

            drawBeam(canvas, beam)
        }

        postInvalidateOnAnimation()
    }

    private fun drawBeam(canvas: Canvas, beam: Beam) {
        val alpha = (
            beam.opacity * (0.8f + sin(beam.phase) * 0.2f)
        ).coerceIn(0f, 1f)

        val color = android.graphics.Color.HSVToColor(
            (alpha * 255).toInt(),
            floatArrayOf(beam.hue, 0.85f, 1f)
        )

        val transparentColor = color and 0x00FFFFFF

        paint.shader = LinearGradient(
            0f,
            0f,
            0f,
            beam.length,
            intArrayOf(
                transparentColor,
                setAlpha(color, alpha * 0.45f),
                color,
                setAlpha(color, alpha * 0.45f),
                transparentColor
            ),
            floatArrayOf(0f, 0.18f, 0.5f, 0.82f, 1f),
            Shader.TileMode.CLAMP
        )

        // Soft glow around each beam
        paint.setShadowLayer(35f, 0f, 0f, setAlpha(color, alpha * 0.7f))

        canvas.save()
        canvas.translate(beam.x, beam.y)
        canvas.rotate(beam.angle)
        canvas.drawRect(
            -beam.width / 2f,
            0f,
            beam.width / 2f,
            beam.length,
            paint
        )
        canvas.restore()

        paint.shader = null
        paint.clearShadowLayer()
    }

    private fun setAlpha(color: Int, alpha: Float): Int {
        return (color and 0x00FFFFFF) or
            ((alpha * 255).toInt().coerceIn(0, 255) shl 24)
    }
}
