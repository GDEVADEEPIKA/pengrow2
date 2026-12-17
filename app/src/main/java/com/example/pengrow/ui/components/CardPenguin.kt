package com.example.pengrow.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.res.imageResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import com.example.pengrow.R
import kotlinx.coroutines.delay
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin
import kotlin.random.Random

// All numbers below are pixel positions in the penguin video frame.
private const val LEFT_EDGE = 150f      // left side of the drawing
private const val TOP_EDGE = 255f       // top of the drawing
private const val DRAW_WIDTH = 420f
private const val DRAW_HEIGHT = 475f    // head to fingertips
private const val CARD_EDGE = 655f      // where the card's top edge is

/** Share of [CardPenguin]'s height that sits above the card. The hands hang over the rest. */
const val PENGUIN_ABOVE_CARD = (CARD_EDGE - TOP_EDGE) / DRAW_HEIGHT

/**
 * The top half of the penguin, holding the edge of the sign-in card.
 *
 * @param thinking raises one hand to its head.
 * @param hauling plays three pulls while the card comes up.
 */
@Composable
fun CardPenguin(
    thinking: Boolean,
    hauling: Boolean,
    height: Dp,
    modifier: Modifier = Modifier
) {
    val body = ImageBitmap.imageResource(R.drawable.penguin_body)
    val leftHand = ImageBitmap.imageResource(R.drawable.penguin_flipper_left)
    val rightHand = ImageBitmap.imageResource(R.drawable.penguin_flipper_right)

    // 3 pulls of 400ms, the same timing as the card's slide
    val heave = remember { Animatable(0f) }
    // Smaller while pulling, then grows to its normal size
    val scaleNow = remember { Animatable(if (hauling) 0.65f else 1f) }
    LaunchedEffect(Unit) {
        if (hauling) {
            repeat(3) {
                heave.animateTo(1f, tween(220, easing = FastOutSlowInEasing))
                heave.animateTo(0f, tween(180))
            }
            scaleNow.animateTo(1f, tween(350, easing = FastOutSlowInEasing))
        }
    }

    val think by animateFloatAsState(
        targetValue = if (thinking) 1f else 0f,
        animationSpec = tween(450, easing = FastOutSlowInEasing),
        label = "think"
    )

    val blink = remember { Animatable(0f) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(Random.nextLong(1800, 3600))
            blink.animateTo(1f, tween(80))
            blink.animateTo(0f, tween(120))
        }
    }

    val loop = rememberInfiniteTransition(label = "penguin")
    val wave by loop.animateFloat(
        initialValue = -1f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(900, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "wave"
    )

    Canvas(
        modifier = modifier
            .height(height * PENGUIN_ABOVE_CARD)
            .width(height * (DRAW_WIDTH / DRAW_HEIGHT))
            .graphicsLayer {
                scaleX = scaleNow.value
                scaleY = scaleNow.value
                transformOrigin = TransformOrigin(0.5f, 1f)   // stays on the card edge
            }
            .semantics { contentDescription = "Penguin mascot" }
    ) {
        val unit = size.width / DRAW_WIDTH
        val dip = heave.value * 26f + wave * 2f   // body moves, hands keep hold of the edge
        val tilt = think * (5f + wave * 2f)

        withTransform({
            scale(unit, unit, Offset.Zero)
            translate(-LEFT_EDGE, -TOP_EDGE)
        }) {
            // Body and face, hidden below the card edge
            clipRect(left = 0f, top = 0f, right = 720f, bottom = CARD_EDGE) {
                withTransform({
                    translate(0f, dip)
                    rotate(tilt, Offset(360f, CARD_EDGE))
                }) {
                    drawImage(body, Offset(LEFT_EDGE, TOP_EDGE))
                    eyelid(Offset(318f, 341f), blink.value)
                    eyelid(Offset(431f, 341f), blink.value)
                }
            }

            // Left hand always holds the card
            val leftShoulder = Offset(262f, 540f + dip)
            val leftGrip = Offset(220f, 710f) - leftShoulder
            hand(
                image = leftHand, imageAt = Offset(136f, 500f),
                restShoulder = Offset(262f, 520f), restTip = Offset(148f, 780f),
                shoulder = leftShoulder,
                angle = degrees(leftGrip), length = hypot(leftGrip.x, leftGrip.y)
            )

            // Right hand holds the card, then lifts to the head while thinking
            val rightShoulder = Offset(470f + 8f * think, 540f + 22f * think + dip)
            val rightGrip = Offset(512f, 710f) - Offset(470f, 540f + dip)
            val gripAngle = degrees(rightGrip)
            val gripLength = hypot(rightGrip.x, rightGrip.y)
            hand(
                image = rightHand, imageAt = Offset(459f, 495f),
                restShoulder = Offset(475f, 520f), restTip = Offset(595f, 800f),
                shoulder = rightShoulder,
                angle = gripAngle + (244f - gripAngle) * think + wave * 4f * think, // gentle tapping
                length = gripLength + (168f - gripLength) * think
            )
        }
    }
}

private fun degrees(v: Offset) = Math.toDegrees(atan2(v.y, v.x).toDouble()).toFloat()

/** Draws a flipper so its shoulder is at [shoulder], pointing along [angle] with [length]. */
private fun DrawScope.hand(
    image: ImageBitmap,
    imageAt: Offset,
    restShoulder: Offset,
    restTip: Offset,
    shoulder: Offset,
    angle: Float,
    length: Float
) {
    val rest = restTip - restShoulder
    val stretch = length / hypot(rest.x, rest.y)
    withTransform({
        translate(shoulder.x, shoulder.y)
        rotate(angle, Offset.Zero)
        scale(stretch, 0.9f, Offset.Zero)
        rotate(-degrees(rest), Offset.Zero)
        translate(-restShoulder.x, -restShoulder.y)
    }) {
        drawImage(image, imageAt)
    }
}

private fun DrawScope.eyelid(center: Offset, closed: Float) {
    if (closed < 0.05f) return
    val w = 30f
    val h = 42f
    clipRect(center.x - w / 2, center.y - h / 2, center.x + w / 2, center.y - h / 2 + h * closed) {
        drawOval(Color(0xFFDCE2E8), Offset(center.x - w / 2, center.y - h / 2), Size(w, h))
    }
    if (closed > 0.85f) {
        drawLine(Color(0xFF0B1B33), Offset(center.x - 12f, center.y + 8f), Offset(center.x + 12f, center.y + 8f), 4f)
    }
}
