package com.example.pengrow.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.layout.layout
import androidx.compose.ui.res.imageResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import com.example.pengrow.R

/** The penguin is only the top half, so all of its visible height is above the card edge. */
const val PENGUIN_ABOVE_CARD = 1f

private const val SPRITE_W = 262f       // penguin_rest.png / penguin_think.png
private const val SPRITE_H = 236f
private const val EDGE_Y = 195f         // y of the card's top edge inside the sprite: body ends at 196, hands hang below it

/**
 * A tiny half penguin on the card's top edge. Its hands rest on the edge.
 * It rises up from behind the card as the card slides in, and while the person is typing
 * ([thinking]) it puts one hand on its head and looks up with a slight tilt.
 *
 * @param height how much of the penguin shows above the card edge.
 */
@Composable
fun CardPenguin(
    thinking: Boolean,
    height: Dp,
    modifier: Modifier = Modifier
) {
    val rest = ImageBitmap.imageResource(R.drawable.penguin_rest)
    val think = ImageBitmap.imageResource(R.drawable.penguin_think)

    val rise = remember { Animatable(0f) }
    LaunchedEffect(Unit) { rise.animateTo(1f, tween(280, easing = FastOutSlowInEasing)) }

    val t by animateFloatAsState(
        targetValue = if (thinking) 1f else 0f,
        animationSpec = tween(220, easing = FastOutSlowInEasing),
        label = "think"
    )

    val total = height * (SPRITE_H / EDGE_Y)           // whole sprite height
    val width = total * (SPRITE_W / SPRITE_H)
    val drop = total - height                          // hands hanging over the card

    Canvas(
        modifier = modifier
            .size(width = width, height = total)
            .layout { m, c ->
                val p = m.measure(c)
                layout(p.width, p.height - drop.roundToPx()) { p.place(0, 0) }   // card starts at the edge
            }
            .semantics { contentDescription = "Penguin mascot" }
    ) {
        val edge = size.height * (EDGE_Y / SPRITE_H)
        val r = rise.value
        // starts hidden behind the card edge; the hands only come out once it is up
        val bottom = edge + (size.height - edge) * r * r * r
        clipRect(left = -size.width, top = -size.height, right = size.width * 2, bottom = bottom) {
            translate(top = (1f - r) * edge) {
                val dst = IntSize(size.width.toInt(), size.height.toInt())
                drawImage(rest, IntOffset.Zero, IntSize(rest.width, rest.height), IntOffset.Zero, dst, alpha = 1f - t, filterQuality = FilterQuality.High)
                if (t > 0.01f) {
                    drawImage(think, IntOffset.Zero, IntSize(think.width, think.height), IntOffset.Zero, dst, alpha = t, filterQuality = FilterQuality.High)
                }
            }
        }
    }
}
