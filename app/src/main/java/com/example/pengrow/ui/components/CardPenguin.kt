package com.example.pengrow.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.imageResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import com.example.pengrow.R
import kotlinx.coroutines.delay

// penguin_sheet.webp: frames cut from the penguin video, 8 per row, 240 x 368 each.
private const val FRAME_W = 240
private const val FRAME_H = 368
private const val COLUMNS = 8
private const val THINK_FIRST = 16
private const val THINK_LAST = 39

/** The penguin that stands on the sign-in card. It looks around and thinks while [thinking]. */
@Composable
fun CardPenguin(thinking: Boolean, height: Dp, modifier: Modifier = Modifier) {
    val sheet = ImageBitmap.imageResource(R.drawable.penguin_sheet)
    var frame by remember { mutableIntStateOf(0) }

    LaunchedEffect(thinking) {
        if (thinking) {
            var next = THINK_FIRST
            var step = 1
            while (true) {
                frame = next
                delay(100)
                if (next == THINK_LAST) step = -1
                if (next == THINK_FIRST) step = 1
                next += step
            }
        } else {
            // Turn back to face the front, then stand still.
            while (frame > THINK_FIRST) {
                frame -= 1
                delay(35)
            }
            frame = 0
        }
    }

    val loop = rememberInfiniteTransition(label = "penguin")
    val wave by loop.animateFloat(
        initialValue = -1f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(1400, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "wave"
    )

    Canvas(
        modifier = modifier
            .height(height)
            .width(height * (FRAME_W.toFloat() / FRAME_H))
            .graphicsLayer {
                // Breathing while idle, a slow head-tilt sway while thinking. Feet stay put.
                transformOrigin = TransformOrigin(0.5f, 1f)
                scaleY = 1f + wave * 0.012f
                rotationZ = if (thinking) wave * 3f else 0f
            }
            .semantics { contentDescription = "Penguin mascot" }
    ) {
        drawImage(
            image = sheet,
            srcOffset = IntOffset((frame % COLUMNS) * FRAME_W, (frame / COLUMNS) * FRAME_H),
            srcSize = IntSize(FRAME_W, FRAME_H),
            dstSize = IntSize(size.width.toInt(), size.height.toInt())
        )
        if (thinking) {
            // Thought bubbles beside the head
            for (i in 0..2) {
                drawCircle(
                    color = Color(0xFFA5B4FC).copy(alpha = 0.5f + 0.4f * wave * if (i % 2 == 0) 1f else -1f),
                    radius = size.width * (0.025f + 0.015f * i),
                    center = Offset(size.width * (0.82f + 0.13f * i), size.height * (0.14f - 0.06f * i))
                )
            }
        }
    }
}
