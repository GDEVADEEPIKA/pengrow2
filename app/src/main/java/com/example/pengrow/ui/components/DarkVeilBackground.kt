package com.example.pengrow.ui.components

import android.graphics.RuntimeShader
import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ShaderBrush

/**
 * Animated "Dark Veil" style background (inspired by reactbits.dev Dark Veil).
 * Android 13+ (API 33): real GPU shader (AGSL).
 * Older devices: smooth animated dark gradient fallback.
 *
 * Usage:
 *   Box(Modifier.fillMaxSize()) {
 *       DarkVeilBackground(Modifier.fillMaxSize())
 *       YourExistingScreen()   // must have transparent background
 *   }
 */
@Composable
fun DarkVeilBackground(
    modifier: Modifier = Modifier,
    hueShift: Float = 0f,          // radians, e.g. 0f..6.28f
    noiseIntensity: Float = 0.04f,
    scanlineIntensity: Float = 0f,
    scanlineFrequency: Float = 0f, // e.g. 2.0f..6.0f if you enable scanlines
    speed: Float = 1f,
    warpAmount: Float = 0.6f
) {
    if (Build.VERSION.SDK_INT >= 33) {
        DarkVeilShader(
            modifier, hueShift, noiseIntensity,
            scanlineIntensity, scanlineFrequency, speed, warpAmount
        )
    } else {
        DarkVeilFallback(modifier)
    }
}

@RequiresApi(33)
@Composable
private fun DarkVeilShader(
    modifier: Modifier,
    hueShift: Float,
    noise: Float,
    scan: Float,
    scanFreq: Float,
    speed: Float,
    warp: Float
) {
    val shader = remember { RuntimeShader(DARK_VEIL_AGSL) }
    var time by remember { mutableFloatStateOf(0f) }

    LaunchedEffect(speed) {
        val start = withFrameNanosCompat()
        while (true) {
            val now = withFrameNanosCompat()
            time = (now - start) / 1_000_000_000f * speed
        }
    }

    Canvas(modifier = modifier.fillMaxSize()) {
        shader.setFloatUniform("resolution", size.width, size.height)
        shader.setFloatUniform("time", time)
        shader.setFloatUniform("hue", hueShift)
        shader.setFloatUniform("warp", warp)
        shader.setFloatUniform("noiseAmt", noise)
        shader.setFloatUniform("scan", scan)
        shader.setFloatUniform("scanFreq", scanFreq)
        drawRect(brush = ShaderBrush(shader))
    }
}

private suspend fun withFrameNanosCompat(): Long =
    androidx.compose.runtime.withFrameNanos { it }

@Composable
private fun DarkVeilFallback(modifier: Modifier) {
    val transition = rememberInfiniteTransition(label = "veil")
    val shift by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1000f,
        animationSpec = infiniteRepeatable(
            animation = tween(9000, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "shift"
    )
    Canvas(modifier.fillMaxSize().background(Color(0xFF050010))) {
        drawRect(
            Brush.linearGradient(
                colors = listOf(
                    Color(0xFF050010), Color(0xFF2A0A6B),
                    Color(0xFF0B1A5C), Color(0xFF050010)
                ),
                start = Offset(shift, 0f),
                end = Offset(size.width - shift, size.height)
            )
        )
    }
}

private const val DARK_VEIL_AGSL = """
uniform float2 resolution;
uniform float time;
uniform float hue;
uniform float warp;
uniform float noiseAmt;
uniform float scan;
uniform float scanFreq;

float hash(float2 p) {
    return fract(sin(dot(p, float2(127.1, 311.7))) * 43758.5453);
}

float3 hueRotate(float3 c, float a) {
    float3 k = float3(0.57735);
    float ca = cos(a);
    float sa = sin(a);
    return c * ca + cross(k, c) * sa + k * dot(k, c) * (1.0 - ca);
}

half4 main(float2 fc) {
    float2 uv = fc / resolution;
    float2 p = (fc * 2.0 - resolution) / min(resolution.x, resolution.y);
    float t = time * 0.25;

    // domain warping for the flowing "veil" look
    for (int i = 1; i < 5; i++) {
        float fi = float(i);
        p.x += warp * 0.6 / fi * sin(fi * 1.7 * p.y + t + 0.3 * fi);
        p.y += warp * 0.6 / fi * cos(fi * 1.3 * p.x + t * 1.1 + 0.5 * fi);
    }

    float v = 0.0;
    v += sin(p.x * 1.5 + t);
    v += sin(p.y * 2.0 - t * 1.3);
    v += sin((p.x + p.y) * 1.2 + t * 0.7);
    v += sin(length(p) * 2.5 - t * 1.5);
    v = v * 0.25 + 0.5;

    float3 dark = float3(0.015, 0.0, 0.05);
    float3 glow = float3(0.38, 0.14, 0.80);
    float3 col = mix(dark, glow, smoothstep(0.25, 0.95, v));
    col += float3(0.04, 0.10, 0.30) * pow(v, 4.0);

    col = hueRotate(col, hue);

    // soft vignette
    float2 d = uv - 0.5;
    col *= 1.0 - dot(d, d) * 1.2;

    // scanlines + film noise (off by default)
    col *= 1.0 - scan * 0.5 * (0.5 + 0.5 * sin(fc.y * scanFreq));
    col += (hash(fc + time) - 0.5) * noiseAmt;

    return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
"""
