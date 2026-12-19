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

private val Purple = Color(0xFF32105D)
private val PurpleDark = Color(0xFF2A0D4F)
private val PurpleLight = Color(0xFFA78BFA)
private val Beak = Color(0xFF3B1465)

/**
 * A half penguin peeking over the card's top edge with its flippers resting on top of the card.
 *
 * @param height   how much of the penguin is visible above the card edge.
 */
@Composable
fun CardPenguin(
    height: Dp,
    modifier: Modifier = Modifier
) {
    val width = height * 2.1f          // wide enough for the flippers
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
        val cx = w * 0.68f              // penguin sits right of centre
        val r = h * 0.40f               // head radius

        drawFlipper(cx, h, r, left = true)
        drawBody(cx, h, r)
        drawHead(cx, h, r)
        drawFlipper(cx, h, r, left = false)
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

private fun DrawScope.drawHead(cx: Float, edge: Float, r: Float) {
    val pivot = Offset(cx, edge - r * 0.95f)           // neck
    run {
        val c = Offset(cx, edge - r * 1.55f)
        // head
        drawCircle(Purple, r, c)
        // white face patch
        drawOval(Color.White, Offset(c.x - r * 0.82f, c.y - r * 0.42f), Size(r * 1.64f, r * 1.28f))
        // eyes
        val look = Offset.Zero
        val ex = r * 0.36f
        val ey = c.y + r * 0.08f
        val eyeR = r * 0.2f
        // left eye: open ring with pupil
        drawCircle(PurpleDark, eyeR, Offset(c.x - ex, ey))
        drawCircle(Color.White, eyeR * 0.45f, Offset(c.x - ex - eyeR * 0.25f, ey - eyeR * 0.3f))
        drawCircle(PurpleDark, eyeR * 0.45f, Offset(c.x - ex + look.x, ey + look.y))
        // right eye: simple dot, like the sketch
        drawCircle(PurpleDark, eyeR * 0.75f, Offset(c.x + ex + look.x, ey + look.y))
        // eyebrows
        val brow = Stroke(width = r * 0.07f, cap = StrokeCap.Round)
        val by = ey - eyeR * 1.7f
        drawLine(PurpleDark, Offset(c.x - ex - eyeR, by), Offset(c.x - ex + eyeR * 0.8f, by - eyeR * 0.25f),
            strokeWidth = brow.width, cap = StrokeCap.Round)
        drawLine(PurpleDark, Offset(c.x + ex - eyeR * 0.8f, by - eyeR * 0.5f), Offset(c.x + ex + eyeR, by - eyeR * 1.0f),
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
 */
private fun DrawScope.drawFlipper(cx: Float, edge: Float, r: Float, left: Boolean) {
    val dir = if (left) -1f else 1f
    val shoulder = Offset(cx + dir * r * 0.92f, edge - r * 0.55f)
    // flat on the edge, pointing outward and a bit down
    val restAngle = dir * 62f                      // degrees from straight down
    rotate(degrees = restAngle, pivot = shoulder) {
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
        drawPath(path, PurpleLight, style = Stroke(width = r * 0.05f))
    }
}
