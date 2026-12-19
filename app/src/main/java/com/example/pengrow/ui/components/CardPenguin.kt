package com.example.pengrow.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.pengrow.R
import kotlin.math.sin

/** The whole penguin stands on top of the card, so all of its height is above the card edge. */
const val PENGUIN_ABOVE_CARD = 1f

private const val ASPECT = 496f / 640f   // width / height of penguin_cutout.png

/**
 * A small penguin that stands on the card's top edge.
 *
 * @param thinking tilts its head and shows a thought bubble (used while the person is typing).
 * @param hauling plays three pulls while the card slides up.
 */
@Composable
fun CardPenguin(
    thinking: Boolean,
    hauling: Boolean,
    height: Dp,
    modifier: Modifier = Modifier
) {
    // Three pulls (400ms each, same as the card's slide): lean back, dig in, tug, come forward.
    val heave = remember { Animatable(0f) }
    // Smaller while pulling, then grows to its normal size
    val scaleNow = remember { Animatable(if (hauling) 0.7f else 1f) }
    LaunchedEffect(Unit) {
        if (hauling) {
            repeat(3) {
                heave.animateTo(1f, tween(240, easing = FastOutSlowInEasing))
                heave.animateTo(0f, tween(160))
            }
            scaleNow.animateTo(1f, tween(300, easing = FastOutSlowInEasing))
        }
    }

    val think by animateFloatAsState(
        targetValue = if (thinking) 1f else 0f,
        animationSpec = tween(400, easing = FastOutSlowInEasing),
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

    Box(
        modifier = modifier
            .height(height)
            .size(width = height * ASPECT, height = height)
            .offset(y = 3.dp)   // feet rest slightly on the card edge
            .semantics { contentDescription = "Penguin mascot" }
    ) {
        Image(
            painter = painterResource(R.drawable.penguin_cutout),
            contentDescription = null,
            contentScale = ContentScale.Fit,
            modifier = Modifier
                .size(width = height * ASPECT, height = height)
                .graphicsLayer {
                    transformOrigin = TransformOrigin(0.5f, 1f)   // pivots on its feet
                    scaleX = scaleNow.value
                    // pulling: lean back and squash a little; thinking: head tilt with a gentle sway
                    rotationZ = -9f * heave.value + think * (7f + sway * 2.5f)
                    scaleY = scaleNow.value * (1f - 0.05f * heave.value)
                    translationX = -3f * density * heave.value
                }
        )

        // Thought bubble to the left of the head, so the penguin can stay in the corner
        if (think > 0.01f) {
            Canvas(
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .wrapContentSize(unbounded = true, align = Alignment.TopStart)
                    .offset(x = (-52).dp, y = (-6).dp)
                    .size(width = 46.dp, height = 26.dp)
                    .graphicsLayer { alpha = think }
            ) {
                val bubble = Color(0xFFFFFFFF)
                val edge = Color(0x40A78BFA)
                drawRoundRect(
                    color = bubble,
                    size = Size(size.width, size.height),
                    cornerRadius = CornerRadius(size.height / 2, size.height / 2)
                )
                drawRoundRect(
                    color = edge,
                    size = Size(size.width, size.height),
                    cornerRadius = CornerRadius(size.height / 2, size.height / 2),
                    style = androidx.compose.ui.graphics.drawscope.Stroke(width = 1.dp.toPx())
                )
                // little tail dots towards the penguin
                drawCircle(bubble, 3.dp.toPx(), Offset(size.width + 3.dp.toPx(), size.height - 2.dp.toPx()))
                drawCircle(bubble, 1.8.dp.toPx(), Offset(size.width + 8.dp.toPx(), size.height + 2.dp.toPx()))
                // three dots that pulse one after another
                for (i in 0..2) {
                    val p = (sin((dots - i * 0.18f) * 2f * Math.PI.toFloat()) + 1f) / 2f
                    drawCircle(
                        color = Color(0xFF7C3AED).copy(alpha = 0.35f + 0.65f * p),
                        radius = (2.4f + 1.2f * p).dp.toPx(),
                        center = Offset(size.width * (0.28f + 0.22f * i), size.height / 2)
                    )
                }
            }
        }
    }
}
