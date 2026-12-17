package com.example.pengrow.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import kotlinx.coroutines.delay
import kotlin.random.Random

/** What the penguin is doing. PEEK = password field with the password visible. */
enum class PenguinMood { IDLE, PULLING, THINKING, PASSWORD, PEEK, SUCCESS }

/** Width / height of the drawing. The bottom edge is flat so it can sit on a card. */
const val PENGUIN_ASPECT = 860f / 650f

// Shapes traced from the PenGroniX intro video (1920x1080 frame coordinates).
private const val BODY = "M628,690 C650,620 700,520 748,470 C735,380 742,280 790,200 C830,135 890,97 960,97 C1070,97 1150,170 1185,265 C1205,320 1190,380 1165,430 C1185,540 1230,610 1268,690 Z"
private const val RIM = "M752,455 C737,370 745,285 792,205 C832,140 895,102 965,100 C885,122 830,175 800,245 C772,310 765,385 778,440 Z"
private const val CHEST = "M877,690 C905,610 940,540 925,450 L1045,500 L1140,455 C1135,540 1175,620 1190,690 Z"
private const val SWOOSH = "M800,412 C850,450 915,485 930,540 C945,595 895,640 872,690 L852,690 C875,635 915,595 900,545 C885,495 825,470 800,412 Z"
private const val FACE = "M846,310 C850,240 905,190 975,188 C1045,188 1095,225 1112,295 L1010,380 L1105,437 L1045,495 C965,465 890,420 846,385 Z"
private const val FAR_FACE = "M1125,300 C1128,240 1145,212 1165,213 C1190,218 1205,265 1204,322 Z"
private const val COLLAR = "M844,404 C905,440 985,475 1045,535 C1070,500 1100,478 1135,466 C1095,500 1065,535 1045,583 C1000,500 920,450 844,404 Z"
private const val BEAK_TOP = "M1008,378 L1110,297 C1200,325 1290,362 1372,388 Z"
private const val BEAK_BOTTOM = "M1008,381 L1372,388 C1280,432 1185,462 1105,475 L1105,437 Z"

private fun parse(d: String): Path = PathParser().parsePathString(d).toPath()

private val Navy = Color(0xFF041B45)
private val Blue = Color(0xFF0B5BC4)
private val Cyan = Color(0xFF2BD0F5)
private val Snow = Color(0xFFF8FAFF)
private val Shade = Color(0xFFD5DDF0)

private class PenguinPaths {
    val body = parse(BODY)
    val rim = parse(RIM)
    val chest = parse(CHEST)
    val swoosh = parse(SWOOSH)
    val face = parse(FACE)
    val farFace = parse(FAR_FACE)
    val collar = parse(COLLAR)
    val beakTop = parse(BEAK_TOP)
    val beakBottom = parse(BEAK_BOTTOM)
}

/**
 * The animated PenGroniX penguin.
 *
 * @param tug 0..1, how hard it is pulling right now (only used while PULLING).
 */
@Composable
fun PenguinMascot(
    mood: PenguinMood,
    width: Dp,
    modifier: Modifier = Modifier,
    tug: () -> Float = { 0f }
) {
    val paths = remember { PenguinPaths() }
    val loop = rememberInfiniteTransition(label = "penguinLoop")
    // One slow cycle drives breathing, thinking tilts and eye movement.
    val phase by loop.animateFloat(
        0f, (2 * Math.PI).toFloat(),
        infiniteRepeatable(tween(3200, easing = LinearEasing)), label = "phase"
    )

    val blink = remember { Animatable(0f) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(Random.nextLong(1800, 3800))
            blink.animateTo(1f, tween(80))
            blink.animateTo(0f, tween(120))
        }
    }

    val ease = tween<Float>(350, easing = FastOutSlowInEasing)
    val cover by animateFloatAsState(if (mood == PenguinMood.PASSWORD) 1f else 0f, ease, label = "cover")
    val grip by animateFloatAsState(if (mood == PenguinMood.PULLING) 1f else 0f, ease, label = "grip")
    val think by animateFloatAsState(if (mood == PenguinMood.THINKING) 1f else 0f, ease, label = "think")
    val focus by animateFloatAsState(if (mood == PenguinMood.PEEK) 1f else 0f, ease, label = "focus")
    val happy by animateFloatAsState(if (mood == PenguinMood.SUCCESS) 1f else 0f, ease, label = "happy")

    Canvas(
        modifier = modifier
            .width(width)
            .aspectRatio(PENGUIN_ASPECT)
            .semantics { contentDescription = "Penguin mascot" }
    ) {
        val s = size.width / 860f
        val pull = tug() * grip
        val breathe = kotlin.math.sin(phase) * 4f
        val tilt = think * kotlin.math.sin(phase) * 6f - pull * 9f + focus * 3f
        val hop = happy * kotlin.math.abs(kotlin.math.sin(phase * 3f)) * 28f
        val look = Offset(
            think * kotlin.math.sin(phase * 2f) * 9f + focus * 6f,
            -think * (6f + kotlin.math.cos(phase) * 6f) + focus * 7f + pull * 6f
        )

        withTransform({
            scale(s, s, Offset.Zero)
            translate(-540f, -40f - hop + breathe)
            rotate(tilt, Offset(948f, 690f))
        }) {
            drawPath(paths.body, Brush.linearGradient(listOf(Blue, Navy, Navy), Offset(700f, 100f), Offset(1150f, 690f)))
            drawPath(paths.rim, Brush.linearGradient(listOf(Cyan, Blue), Offset(760f, 200f), Offset(900f, 300f)))
            drawPath(paths.chest, Brush.linearGradient(listOf(Snow, Shade), Offset(1000f, 500f), Offset(1160f, 690f)))
            drawPath(paths.swoosh, Brush.verticalGradient(listOf(Blue, Cyan, Blue), 410f, 690f))
            drawPath(paths.face, Brush.linearGradient(listOf(Snow, Shade), Offset(900f, 200f), Offset(1080f, 480f)))
            drawPath(paths.farFace, Snow)
            drawPath(paths.collar, Brush.linearGradient(listOf(Navy, Blue, Cyan), Offset(850f, 410f), Offset(1135f, 540f)))

            val lid = maxOf(blink.value, focus * 0.25f)
            eye(Offset(964f, 298f), 52f, look, lid, happy)
            clipPath(paths.farFace) { eye(Offset(1160f, 278f), 28f, look * 0.5f, lid, happy) }

            drawPath(paths.beakTop, Brush.linearGradient(listOf(Navy, Blue, Cyan), Offset(1040f, 320f), Offset(1370f, 390f)))
            drawPath(paths.beakBottom, Brush.linearGradient(listOf(Navy, Blue), Offset(1060f, 470f), Offset(1340f, 390f)))
            drawLine(Cyan, Offset(1012f, 380f), Offset(1368f, 388f), 7f, StrokeCap.Round)

            // Flippers: resting at the sides, gripping the rope, or covering the eyes.
            val flap = happy * (60f + kotlin.math.sin(phase * 6f) * 40f)
            val restL = Offset(668f - flap, 680f - flap * 2f)
            val restR = Offset(1228f + flap, 680f - flap * 2f)
            flipper(Offset(735f, 610f), between(between(restL, Offset(770f, 690f - pull * 40f), grip), Offset(1030f, 205f), cover), cover)
            flipper(Offset(1180f, 610f), between(between(restR, Offset(1125f, 690f - pull * 40f), grip), Offset(1155f, 185f), cover), cover)

            // Thought dots
            if (think > 0.01f) {
                for (i in 0..2) {
                    val pulse = 0.5f + 0.5f * kotlin.math.sin(phase * 3f - i)
                    drawCircle(Cyan.copy(alpha = think * (0.35f + 0.65f * pulse)), 12f + i * 6f, Offset(1225f + i * 48f, 190f - i * 48f))
                }
            }
        }
    }
}

private fun between(a: Offset, b: Offset, t: Float) = Offset(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)

private fun DrawScope.eye(c: Offset, r: Float, look: Offset, lid: Float, happy: Float) {
    if (happy > 0.5f) {
        drawArc(Navy, 200f, 140f, false, Offset(c.x - r, c.y - r * 0.4f), Size(r * 2f, r * 1.6f),
            style = Stroke(r * 0.28f, cap = StrokeCap.Round))
        return
    }
    val open = (1f - lid).coerceAtLeast(0.08f)
    withTransform({ scale(1f, open, c) }) {
        drawCircle(Navy, r, c)
        val p = c + look
        drawCircle(Brush.radialGradient(listOf(Cyan, Blue, Navy), center = p + Offset(0f, r * 0.35f), radius = r), r * 0.72f, p)
        drawCircle(Color(0xFF020B22), r * 0.34f, p)
        drawCircle(Color.White, r * 0.17f, p + Offset(r * 0.3f, -r * 0.3f))
    }
}

/** A tapered wing from the shoulder to the tip; it widens when covering an eye. */
private fun DrawScope.flipper(shoulder: Offset, tip: Offset, cover: Float) {
    val d = tip - shoulder
    val len = d.getDistance().coerceAtLeast(1f)
    val n = Offset(-d.y / len, d.x / len)
    val w = 52f + 105f * cover
    val mid = between(shoulder, tip, 0.65f)
    val end = tip + d / len * (35f * cover)
    val path = Path().apply {
        moveTo(shoulder.x + n.x * 34f, shoulder.y + n.y * 34f)
        quadraticTo(mid.x + n.x * w, mid.y + n.y * w, end.x, end.y)
        quadraticTo(mid.x - n.x * w, mid.y - n.y * w, shoulder.x - n.x * 34f, shoulder.y - n.y * 34f)
        close()
    }
    drawPath(path, Brush.linearGradient(listOf(Navy, Blue), shoulder, end))
    drawPath(path, Cyan, style = Stroke(6f))
}
