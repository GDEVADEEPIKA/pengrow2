package com.example.pengrow.ui.components

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.sin

/** Only the top half of the penguin shows; the rest is "behind" the card, so all of [height] is above the edge. */
const val PENGUIN_ABOVE_CARD = 1f

private val Purple = Color(0xFF7C3AED)
private val PurpleDark = Color(0xFF5B21B6)
private val PurpleLight = Color(0xFFA78BFA)
private val Beak = Color(0xFFFBBF24)

/**
 * A half penguin peeking over the card's top edge with its flippers resting on top of the card.
 *
 * @param thinking while the person is typing: head tilts, eyes look up at the thought bubble,
 *                 one flipper goes to its chin.
 * @param height   how much of the penguin is visible above the card edge.
 */
@Composable
fun CardPenguin(
    thinking: Boolean,
    height: Dp,
    modifier: Modifier = Modifier
) {
    val think by animateFloatAsState(
        targetValue = if (thinking) 1f else 0f,
        animationSpec = tween(250, easing = FastOutSlowInEasing),
        label = "think"
    )

    val loop = rememberInfiniteTransition(label = "penguin")
    // slow sway while thinking
    val sway by loop.animateFloat(
        initialValue = -1f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(900, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "sway"
    )
    // phase 0..1 for the thought-bubble dots
    val dots by loop.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(1200, easing = LinearEasing)),
        label = "dots"
    )

    val width = height * 2.1f          // wide enough for the flippers and the bubble
    val flipperDrop = height * 0.2f    // flippers lie a little over the card, below the edge line

    Canvas(
        modifier = modifier
            .size(width = width, height = height + flipperDrop)
            // report only the height above the edge, so the card starts right at the penguin's waist
            .layout { measurable, constraints ->
                val p = measurable.measure(constraints)
                layout(p.width, p.height - flipperDrop.roundToPx()) { p.place(0, 0) }
            }
            .semantics { contentDescription = "Penguin mascot" }
    ) {
        val w = size.width
        val h = height.toPx()           // y of the card edge
        val cx = w * 0.68f              // penguin sits right of centre, bubble goes on its left
        val r = h * 0.40f               // head radius

        drawFlipper(cx, h, r, left = true, lift = 0f, sway = sway * think)
        drawBody(cx, h, r)
        drawHead(cx, h, r, think, sway)
        // right flipper last when thinking so it passes in front of the chin
        drawFlipper(cx, h, r, left = false, lift = think, sway = sway * think)

        if (think > 0.01f) drawBubble(cx - r * 1.45f, h * 0.18f, think, dots)
    }
}

/** Shoulders and chest, cut flat by the card edge. */
private fun DrawScope.drawBody(cx: Float, edge: Float, r: Float) {
    clipRect(0f, 0f, size.width, edge) {
        // purple back/shoulders
        drawOval(Purple, Offset(cx - r * 1.05f, edge - r * 1.1f), Size(r * 2.1f, r * 2.4f))
        // white belly
        drawOval(Color.White, Offset(cx - r * 0.62f, edge - r * 0.95f), Size(r * 1.24f, r * 2.1f))
    }
}

private fun DrawScope.drawHead(cx: Float, edge: Float, r: Float, think: Float, sway: Float) {
    val pivot = Offset(cx, edge - r * 0.95f)           // neck
    rotate(degrees = think * (8f + sway * 2.5f), pivot = pivot) {
        val c = Offset(cx, edge - r * 1.55f)
        // head
        drawCircle(Purple, r, c)
        // white face patch
        drawOval(Color.White, Offset(c.x - r * 0.82f, c.y - r * 0.42f), Size(r * 1.64f, r * 1.28f))
        // eyes: they glance up (toward the thought bubble) while thinking
        val look = Offset(-r * 0.10f * think, -r * 0.14f * think)
        val ex = r * 0.36f
        val ey = c.y + r * 0.08f
        val eyeR = r * 0.2f
        // left eye: open ring with pupil
        drawCircle(PurpleDark, eyeR, Offset(c.x - ex, ey))
        drawCircle(Color.White, eyeR * 0.45f, Offset(c.x - ex - eyeR * 0.25f, ey - eyeR * 0.3f))
        drawCircle(PurpleDark, eyeR * 0.45f, Offset(c.x - ex + look.x, ey + look.y))
        // right eye: simple dot, like the sketch
        drawCircle(PurpleDark, eyeR * 0.75f, Offset(c.x + ex + look.x, ey + look.y))
        // eyebrows; the right one rises while thinking
        val brow = Stroke(width = r * 0.07f, cap = StrokeCap.Round)
        val by = ey - eyeR * 1.7f
        drawLine(PurpleDark, Offset(c.x - ex - eyeR, by), Offset(c.x - ex + eyeR * 0.8f, by - eyeR * 0.25f * think),
            strokeWidth = brow.width, cap = StrokeCap.Round)
        drawLine(PurpleDark, Offset(c.x + ex - eyeR * 0.8f, by - eyeR * 0.5f * think), Offset(c.x + ex + eyeR, by - eyeR * 1.0f * think),
            strokeWidth = brow.width, cap = StrokeCap.Round)
        // little beak
        val beak = Path().apply {
            moveTo(c.x - r * 0.14f, c.y + r * 0.34f)
            lineTo(c.x + r * 0.14f, c.y + r * 0.34f)
            lineTo(c.x, c.y + r * 0.56f)
            close()
        }
        drawPath(beak, Beak)
    }
}

/**
 * A flipper resting on top of the card edge, going out to the side and slightly over the card.
 * When [lift] > 0 the right one swings up to the chin ("hmm").
 */
private fun DrawScope.drawFlipper(cx: Float, edge: Float, r: Float, left: Boolean, lift: Float, sway: Float) {
    val dir = if (left) -1f else 1f
    val shoulder = Offset(cx + dir * r * 0.92f, edge - r * 0.55f)
    // rest: flat on the edge pointing outward and a bit down; lift: up toward the chin
    val restAngle = dir * 62f                      // degrees from straight down
    val chinAngle = dir * 215f                     // swings round the front towards the chin
    val angle = restAngle + (chinAngle - restAngle) * lift + sway * 3f
    rotate(degrees = angle, pivot = shoulder) {
        val len = r * 1.25f
        val wd = r * 0.34f
        val path = Path().apply {
            moveTo(shoulder.x - wd * 0.8f, shoulder.y)
            cubicTo(
                shoulder.x - wd * 1.5f, shoulder.y + len * 0.45f,
                shoulder.x - wd * 0.7f, shoulder.y + len * 0.9f,
                shoulder.x, shoulder.y + len
            )
            cubicTo(
                shoulder.x + wd * 0.7f, shoulder.y + len * 0.9f,
                shoulder.x + wd * 1.5f, shoulder.y + len * 0.45f,
                shoulder.x + wd * 0.8f, shoulder.y
            )
            close()
        }
        drawPath(path, PurpleDark)
        drawPath(path, Purple.copy(alpha = 0.55f), style = Stroke(width = r * 0.05f))
    }
}

private fun DrawScope.drawBubble(right: Float, top: Float, alpha: Float, dots: Float) {
    val bw = 46.dp.toPx()
    val bh = 26.dp.toPx()
    val left = right - bw
    val bubble = Color.White.copy(alpha = alpha)
    val edgeColor = PurpleLight.copy(alpha = 0.5f * alpha)
    val corner = CornerRadius(bh / 2, bh / 2)
    drawRoundRect(bubble, Offset(left, top), Size(bw, bh), corner)
    drawRoundRect(edgeColor, Offset(left, top), Size(bw, bh), corner, style = Stroke(1.dp.toPx()))
    // tail dots towards the penguin
    drawCircle(bubble, 3.dp.toPx(), Offset(right + 3.dp.toPx(), top + bh - 2.dp.toPx()))
    drawCircle(bubble, 1.8.dp.toPx(), Offset(right + 8.dp.toPx(), top + bh + 2.dp.toPx()))
    // three dots that pulse one after another
    for (i in 0..2) {
        val p = (sin((dots - i * 0.18f) * 2f * Math.PI.toFloat()) + 1f) / 2f
        drawCircle(
            color = Color(0xFF7C3AED).copy(alpha = (0.35f + 0.65f * p) * alpha),
            radius = (2.4f + 1.2f * p).dp.toPx(),
            center = Offset(left + bw * (0.28f + 0.22f * i), top + bh / 2)
        )
    }
}
