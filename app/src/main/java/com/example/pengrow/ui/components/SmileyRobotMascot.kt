package com.example.pengrow.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp

@Composable
fun SmileyRobotMascot(
    modifier: Modifier = Modifier
) {
    // Gentle floating animation (1 - 3dp vertical float)
    val infiniteTransition = rememberInfiniteTransition(label = "RobotFloatTransition")
    val floatY by infiniteTransition.animateFloat(
        initialValue = -3f,
        targetValue = 3f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2400, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "FloatAnimation"
    )

    Box(
        modifier = modifier
            .offset(y = floatY.dp)
            .size(96.dp)
            .shadow(
                elevation = 16.dp,
                shape = CircleShape,
                ambientColor = Color(0x66818CF8),
                spotColor = Color(0xAA6366F1)
            )
            .clip(CircleShape)
            .background(
                brush = Brush.radialGradient(
                    colors = listOf(
                        Color(0xFF312E81).copy(alpha = 0.85f),
                        Color(0xFF1E1B4B).copy(alpha = 0.95f),
                        Color(0xFF120F17)
                    )
                )
            )
            .border(
                width = 1.2.dp,
                brush = Brush.linearGradient(
                    colors = listOf(
                        Color(0xFFA5B4FC).copy(alpha = 0.8f),
                        Color(0xFF6366F1).copy(alpha = 0.3f)
                    )
                ),
                shape = CircleShape
            ),
        contentAlignment = Alignment.Center
    ) {
        // Soft Luminous Glow Aura
        Box(
            modifier = Modifier
                .size(72.dp)
                .clip(CircleShape)
                .background(
                    brush = Brush.verticalGradient(
                        colors = listOf(
                            Color(0x33A5B4FC),
                            Color(0x116366F1)
                        )
                    )
                ),
            contentAlignment = Alignment.Center
        ) {
            // Smiley Robot Mascot Canvas
            Canvas(modifier = Modifier.size(56.dp)) {
                val w = size.width
                val h = size.height

                // Antenna Pole
                drawLine(
                    color = Color(0xFFA5B4FC),
                    start = Offset(w * 0.5f, h * 0.08f),
                    end = Offset(w * 0.5f, h * 0.22f),
                    strokeWidth = 3.dp.toPx(),
                    cap = StrokeCap.Round
                )
                // Antenna Bulb Glow
                drawCircle(
                    color = Color(0xFFC7D2FE),
                    radius = 4.5.dp.toPx(),
                    center = Offset(w * 0.5f, h * 0.08f)
                )
                drawCircle(
                    color = Color(0xFF818CF8),
                    radius = 3.dp.toPx(),
                    center = Offset(w * 0.5f, h * 0.08f)
                )

                // Left & Right Ear Caps
                drawRoundRect(
                    color = Color(0xFF6366F1),
                    topLeft = Offset(w * 0.10f, h * 0.42f),
                    size = Size(w * 0.08f, h * 0.22f),
                    cornerRadius = CornerRadius(3.dp.toPx(), 3.dp.toPx())
                )
                drawRoundRect(
                    color = Color(0xFF6366F1),
                    topLeft = Offset(w * 0.82f, h * 0.42f),
                    size = Size(w * 0.08f, h * 0.22f),
                    cornerRadius = CornerRadius(3.dp.toPx(), 3.dp.toPx())
                )

                // Main Head Outer Shell
                drawRoundRect(
                    brush = Brush.verticalGradient(
                        colors = listOf(Color(0xFF312E81), Color(0xFF1E1B4B))
                    ),
                    topLeft = Offset(w * 0.16f, h * 0.22f),
                    size = Size(w * 0.68f, h * 0.62f),
                    cornerRadius = CornerRadius(16.dp.toPx(), 16.dp.toPx())
                )
                drawRoundRect(
                    color = Color(0xFFA5B4FC).copy(alpha = 0.5f),
                    topLeft = Offset(w * 0.16f, h * 0.22f),
                    size = Size(w * 0.68f, h * 0.62f),
                    cornerRadius = CornerRadius(16.dp.toPx(), 16.dp.toPx()),
                    style = Stroke(width = 1.2.dp.toPx())
                )

                // Face Screen Plate
                drawRoundRect(
                    color = Color(0xFF0F0D1B),
                    topLeft = Offset(w * 0.24f, h * 0.32f),
                    size = Size(w * 0.52f, h * 0.42f),
                    cornerRadius = CornerRadius(12.dp.toPx(), 12.dp.toPx())
                )

                // Happy Eyes
                val eyeLeftPath = Path().apply {
                    moveTo(w * 0.33f, h * 0.49f)
                    quadraticTo(w * 0.38f, h * 0.42f, w * 0.43f, h * 0.49f)
                }
                drawPath(
                    path = eyeLeftPath,
                    color = Color(0xFFA5B4FC),
                    style = Stroke(width = 2.8.dp.toPx(), cap = StrokeCap.Round)
                )

                val eyeRightPath = Path().apply {
                    moveTo(w * 0.57f, h * 0.49f)
                    quadraticTo(w * 0.62f, h * 0.42f, w * 0.67f, h * 0.49f)
                }
                drawPath(
                    path = eyeRightPath,
                    color = Color(0xFFA5B4FC),
                    style = Stroke(width = 2.8.dp.toPx(), cap = StrokeCap.Round)
                )

                // Rosy Cheek Blushes
                drawCircle(
                    color = Color(0x33F472B6),
                    radius = 3.dp.toPx(),
                    center = Offset(w * 0.32f, h * 0.56f)
                )
                drawCircle(
                    color = Color(0x33F472B6),
                    radius = 3.dp.toPx(),
                    center = Offset(w * 0.68f, h * 0.56f)
                )

                // Warm Friendly Smile Arc
                val smilePath = Path().apply {
                    moveTo(w * 0.40f, h * 0.58f)
                    quadraticTo(w * 0.50f, h * 0.68f, w * 0.60f, h * 0.58f)
                }
                drawPath(
                    path = smilePath,
                    color = Color(0xFF818CF8),
                    style = Stroke(width = 2.2.dp.toPx(), cap = StrokeCap.Round)
                )
            }
        }
    }
}
