@file:OptIn(ExperimentalMaterial3Api::class)

package com.example.pengrow

import android.annotation.SuppressLint
import androidx.compose.runtime.saveable.rememberSaveable
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.webkit.WebViewAssetLoader
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import android.util.Patterns
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.Crossfade
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import kotlin.random.Random
import kotlinx.coroutines.launch
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.material.icons.filled.ArrowDropUp
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.SmartToy
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import com.example.pengrow.ui.components.RoboWorkzBackground
import com.example.pengrow.ui.theme.PengrowTheme
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.UserProfileChangeRequest
import kotlinx.coroutines.delay
import kotlin.OptIn

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            PengrowTheme {
                AppNavigation()
            }
        }
    }
}

enum class Screen {
    VideoIntro,
    Auth,
    Welcome,
    Hmi
}

@Composable
fun AppNavigation() {
    var currentScreen by rememberSaveable { mutableStateOf(Screen.VideoIntro) }
    var userName by rememberSaveable { mutableStateOf("") }

    Crossfade(
        targetState = currentScreen,
        animationSpec = tween(durationMillis = 500),
        label = "ScreenTransition"
    ) { screen ->
        when (screen) {
            Screen.VideoIntro -> {
                VideoIntroScreen(
                    onVideoFinished = { currentScreen = Screen.Auth }
                )
            }
            Screen.Auth -> {
                AuthScreen(
                    onAuthSuccess = { name ->
                        userName = name.ifBlank { "User" }
                        currentScreen = Screen.Welcome
                    }
                )
            }
            Screen.Welcome -> {
                WelcomeScreen(
                    userName = userName,
                    onContinue = { currentScreen = Screen.Hmi },
                    onLogout = {
                        FirebaseAuth.getInstance().signOut()
                        currentScreen = Screen.Auth
                    }
                )
            }
            Screen.Hmi -> {
                HmiScreen(onExit = { currentScreen = Screen.Welcome })
            }
        }
    }
}

// ==========================================
// 1. STARTUP VIDEO SCREEN (PENGRONIX VIDEO)
// ==========================================
@Composable
fun VideoIntroScreen(
    onVideoFinished: () -> Unit
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    val exoPlayer = remember {
        ExoPlayer.Builder(context).build().apply {
            val videoUri = Uri.parse("android.resource://${context.packageName}/${R.raw.pengronix}")
            setMediaItem(MediaItem.fromUri(videoUri))
            volume = 0f   // no sound
            prepare()
            playWhenReady = true
        }
    }

    var hasFinished by remember { mutableStateOf(false) }

    fun triggerFinish() {
        if (!hasFinished) {
            hasFinished = true
            onVideoFinished()
        }
    }

    // Safety Timeout (4s max) + Position/Duration Polling + State Ended
    LaunchedEffect(exoPlayer) {
        val startTime = System.currentTimeMillis()
        while (!hasFinished) {
            val elapsed = System.currentTimeMillis() - startTime
            val dur = exoPlayer.duration
            val pos = exoPlayer.currentPosition

            if (elapsed >= 4000L) {
                triggerFinish()
                break
            }
            if (dur > 0 && pos >= dur - 250L) {
                triggerFinish()
                break
            }
            if (exoPlayer.playbackState == Player.STATE_ENDED) {
                triggerFinish()
                break
            }
            delay(150)
        }
    }

    DisposableEffect(exoPlayer) {
        val listener = object : Player.Listener {
            override fun onPlaybackStateChanged(playbackState: Int) {
                if (playbackState == Player.STATE_ENDED) {
                    triggerFinish()
                }
            }

            override fun onPlayerError(error: androidx.media3.common.PlaybackException) {
                triggerFinish()
            }
        }
        exoPlayer.addListener(listener)

        onDispose {
            exoPlayer.removeListener(listener)
            exoPlayer.release()
        }
    }

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_PAUSE -> exoPlayer.pause()
                Lifecycle.Event.ON_RESUME -> exoPlayer.play()
                else -> {}
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)

        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black)
            .clickable {
                triggerFinish()
            }
    ) {
        AndroidView(
            factory = { ctx ->
                PlayerView(ctx).apply {
                    player = exoPlayer
                    useController = false
                    layoutParams = FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    )
                }
            },
            modifier = Modifier.fillMaxSize()
        )
    }
}

// ==========================================
// PENGUIN ROBOT MASCOT
// ==========================================
@Composable
fun rememberTransparentPenguinBitmap(): ImageBitmap {
    val context = LocalContext.current
    return remember {
        val options = BitmapFactory.Options().apply { inMutable = true }
        val src = BitmapFactory.decodeResource(context.resources, R.drawable.penguin_robot, options) 
            ?: Bitmap.createBitmap(100, 100, Bitmap.Config.ARGB_8888)
        
        val width = src.width
        val height = src.height
        val bmp = src.copy(Bitmap.Config.ARGB_8888, true)
        
        val centerX = width / 2f
        val centerY = height / 2f
        val radius = Math.min(centerX, centerY) * 0.98f

        val pixels = IntArray(width * height)
        bmp.getPixels(pixels, 0, width, 0, 0, width, height)

        for (y in 0 until height) {
            for (x in 0 until width) {
                val dx = x - centerX
                val dy = y - centerY
                val dist = Math.sqrt((dx * dx + dy * dy).toDouble()).toFloat()
                if (dist > radius) {
                    pixels[y * width + x] = 0x00000000 // Transparent outside circle
                }
            }
        }
        bmp.setPixels(pixels, 0, width, 0, 0, width, height)
        bmp.asImageBitmap()
    }
}

/**
 * Living penguin logo (uses res/drawable/penguin_logo.png - a clean, centred circular logo).
 *  - pops in when the screen opens
 *  - floats gently and blinks by itself every 2-5 s (sometimes a quick double blink)
 *  - touch: it squishes in while the finger is down and pops back out on release,
 *    then reacts with a different animation each tap: happy hop, wiggle, spin, double blink + pop, shake "no"
 * Eye position below is measured on penguin_logo.png (fractions of the square image).
 */
@Composable
fun SmileyRobotMascot(
    modifier: Modifier = Modifier
) {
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

    val blink = remember { Animatable(0f) }      // eyelid: 0 = open, 1 = closed
    val happy = remember { Animatable(0f) }      // happy "^" eye: 0..1
    val scale = remember { Animatable(0f) }      // starts at 0 -> pops in
    val rotation = remember { Animatable(0f) }   // degrees
    val hop = remember { Animatable(0f) }        // dp, negative = up
    val nod = remember { Animatable(0f) }        // head nod tilt, degrees
    val handOut = remember { Animatable(0f) }    // 0 = hidden, 1 = flipper out
    val handWave = remember { Animatable(0f) }   // wave angle, degrees
    val hiAlpha = remember { Animatable(0f) }    // "Hi!" bubble
    val scope = rememberCoroutineScope()

    suspend fun doBlink() {
        blink.animateTo(1f, tween(durationMillis = 70))
        blink.animateTo(0f, tween(durationMillis = 120))
    }

    // Pop in when it first appears
    LaunchedEffect(Unit) {
        scale.animateTo(1f, spring(dampingRatio = 0.45f, stiffness = 180f))
    }

    // Never idle: every second do the next move
    // blink -> happy hop -> wiggle -> happy spin -> double blink -> (repeat)
    LaunchedEffect(Unit) {
        delay(500L)
        var step = 0
        while (true) {
            when (step % 5) {
                0 -> launch { doBlink() }
                1 -> { // happy hop
                    launch { happy.animateTo(1f, tween(90)); delay(450L); happy.animateTo(0f, tween(120)) }
                    launch {
                        hop.animateTo(-16f, tween(140, easing = FastOutSlowInEasing))
                        hop.animateTo(0f, spring(dampingRatio = 0.4f, stiffness = 400f))
                    }
                }
                2 -> launch { // wiggle
                    repeat(3) {
                        rotation.animateTo(11f, tween(70))
                        rotation.animateTo(-11f, tween(70))
                    }
                    rotation.animateTo(0f, tween(80))
                }
                3 -> { // happy spin
                    launch { happy.animateTo(1f, tween(90)); delay(500L); happy.animateTo(0f, tween(120)) }
                    launch {
                        rotation.animateTo(360f, tween(650, easing = FastOutSlowInEasing))
                        rotation.snapTo(0f)
                    }
                }
                else -> { // double blink
                    launch { doBlink(); delay(90L); doBlink() }
                }
            }
            step++
            delay(1000L)
        }
    }

    // Tap: flipper comes out, waves "Hi!" and the head nods
    var greeting by remember { mutableStateOf(false) }
    fun sayHi() {
        if (greeting) return
        greeting = true
        scope.launch {
            launch { hiAlpha.animateTo(1f, tween(150)) }
            launch { handOut.animateTo(1f, spring(dampingRatio = 0.55f, stiffness = 300f)) }
            launch {
                repeat(2) {
                    nod.animateTo(14f, tween(180))
                    nod.animateTo(-4f, tween(180))
                }
                nod.animateTo(0f, tween(120))
            }
            repeat(4) {
                handWave.animateTo(22f, tween(150))
                handWave.animateTo(-14f, tween(150))
            }
            handWave.animateTo(0f, tween(100))
            launch { hiAlpha.animateTo(0f, tween(200)) }
            handOut.animateTo(0f, tween(250))
            greeting = false
        }
    }

    Box(
        modifier = modifier
            .size(96.dp)
            .graphicsLayer {
                scaleX = scale.value
                scaleY = scale.value
                rotationZ = rotation.value
                translationY = (floatY + hop.value) * density
            },
        contentAlignment = Alignment.Center
    ) {
        // penguin face (clipped to circle)
        Box(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer {
                    rotationX = nod.value
                    cameraDistance = 14f * density
                }
                .shadow(
                    elevation = 16.dp,
                    shape = CircleShape,
                    ambientColor = Color(0x66A855F7),
                    spotColor = Color(0xAA8B3DFF)
                )
                .clip(CircleShape)
                .background(Color.Transparent)
                .pointerInput(Unit) {
                    detectTapGestures(
                        onPress = {
                            scope.launch { scale.animateTo(0.88f, tween(80)) }
                            val released = tryAwaitRelease()
                            scope.launch { scale.animateTo(1f, spring(dampingRatio = 0.3f, stiffness = 450f)) }
                            if (released) sayHi()
                        }
                    )
                },
            contentAlignment = Alignment.Center
        ) {
            Image(
                painter = painterResource(id = R.drawable.penguin_logo),
                contentDescription = "Penguin mascot",
                contentScale = ContentScale.Fit,
                modifier = Modifier.fillMaxSize()
            )

            // Eyelid drawn over the penguin's eye
            Canvas(modifier = Modifier.matchParentSize()) {
                val closed = maxOf(blink.value, happy.value)
                if (closed > 0.01f) {
                    val cx = size.width * 0.4475f
                    val cy = size.height * 0.3594f
                    val r = size.width * 0.0794f
                    val lidR = r * 1.12f
                    val lidBottom = cy - lidR + 2f * lidR * closed
                    clipRect(left = cx - lidR, top = cy - lidR, right = cx + lidR, bottom = lidBottom) {
                        drawCircle(color = Color(0xFFF6F7FA), radius = lidR, center = Offset(cx, cy))
                    }
                    if (happy.value > 0.6f) {
                        drawArc(
                            color = Color(0xFF002C60),
                            startAngle = 200f,
                            sweepAngle = 140f,
                            useCenter = false,
                            topLeft = Offset(cx - r * 0.9f, cy - r * 0.2f),
                            size = Size(r * 1.8f, r * 1.1f),
                            style = Stroke(width = r * 0.22f, cap = StrokeCap.Round)
                        )
                    } else if (closed > 0.85f) {
                        drawArc(
                            color = Color(0xFF002C60),
                            startAngle = 20f,
                            sweepAngle = 140f,
                            useCenter = false,
                            topLeft = Offset(cx - r * 0.9f, cy - r * 0.55f),
                            size = Size(r * 1.8f, r * 1.1f),
                            style = Stroke(width = r * 0.2f, cap = StrokeCap.Round)
                        )
                    }
                }
            }
        }

        // Flipper ("hand") that comes out of the right side and waves
        Canvas(modifier = Modifier.matchParentSize()) {
            val o = handOut.value
            if (o > 0.01f) {
                val shoulder = Offset(size.width * 0.86f, size.height * 0.70f)
                val len = size.width * 0.42f * o
                val wd = size.width * 0.15f
                withTransform({ rotate(-35f + handWave.value, shoulder) }) {
                    // arm pointing up-right from the shoulder
                    drawRoundRect(
                        color = Color(0xFF0B2A5B),
                        topLeft = Offset(shoulder.x - wd / 2f, shoulder.y - len),
                        size = Size(wd, len),
                        cornerRadius = androidx.compose.ui.geometry.CornerRadius(wd / 2f, wd / 2f)
                    )
                    drawRoundRect(
                        color = Color(0xFF5B8CFF),
                        topLeft = Offset(shoulder.x - wd / 2f, shoulder.y - len),
                        size = Size(wd, len),
                        cornerRadius = androidx.compose.ui.geometry.CornerRadius(wd / 2f, wd / 2f),
                        style = Stroke(width = 2.5f)
                    )
                }
            }
        }

        // "Hi!" speech bubble
        if (hiAlpha.value > 0.01f) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .wrapContentSize(unbounded = true)
                    .offset(x = 34.dp, y = (-26).dp)
                    .graphicsLayer {
                        alpha = hiAlpha.value
                        scaleX = 0.7f + 0.3f * hiAlpha.value
                        scaleY = 0.7f + 0.3f * hiAlpha.value
                    }
                    .background(Color.White, RoundedCornerShape(12.dp))
                    .padding(horizontal = 10.dp, vertical = 4.dp)
            ) {
                Text("Hi! 👋", color = Color(0xFF3B1A8C), fontWeight = FontWeight.Bold, fontSize = 14.sp)
            }
        }
    }
}

// ==========================================
// 2. AUTHENTICATION SYSTEM (SIGN UP FIRST, EMAIL & PASSWORD VALIDATION, FIREBASE)
// ==========================================
@Composable
fun AuthScreen(
    onAuthSuccess: (String) -> Unit
) {
    val context = LocalContext.current
    // Requirement 1 & 7: Defaults to Sign Up tab first for first-time visitors
    var isSignUp by remember { mutableStateOf(true) }

    var emailInput by remember { mutableStateOf("") }
    var passwordInput by remember { mutableStateOf("") }
    var confirmPasswordInput by remember { mutableStateOf("") }

    var isPasswordVisible by remember { mutableStateOf(false) }
    var isConfirmPasswordVisible by remember { mutableStateOf(false) }

    var errorMessage by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(false) }
    var showForgotPasswordDialog by remember { mutableStateOf(false) }

    var isVisible by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { isVisible = true }

    // Email Format Validation
    val isEmailValid = Patterns.EMAIL_ADDRESS.matcher(emailInput.trim()).matches()

    // Requirement 3: Password Validation Rules
    val hasMinLength = passwordInput.length >= 8
    val hasUppercase = passwordInput.any { it.isUpperCase() }
    val hasLowercase = passwordInput.any { it.isLowerCase() }
    val hasNumber = passwordInput.any { it.isDigit() }
    val hasSpecialChar = passwordInput.any { !it.isLetterOrDigit() }
    val isPasswordValid = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar
    val isConfirmPasswordValid = passwordInput == confirmPasswordInput

    // Forgot Password Email Verification Dialog
    if (showForgotPasswordDialog) {
        var resetEmail by remember { mutableStateOf(emailInput) }
        var resetError by remember { mutableStateOf<String?>(null) }

        AlertDialog(
            onDismissRequest = { showForgotPasswordDialog = false },
            title = {
                Text(
                    text = "Reset Password",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0F172A)
                )
            },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(
                        text = "Enter your registered email address to receive a password reset verification link.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color(0xFF64748B)
                    )

                    resetError?.let {
                        Text(text = it, color = Color(0xFFDC2626), fontSize = 12.sp)
                    }

                    OutlinedTextField(
                        value = resetEmail,
                        onValueChange = { resetEmail = it; resetError = null },
                        label = { Text("Email Address") },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth(),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email)
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (resetEmail.isBlank() || !Patterns.EMAIL_ADDRESS.matcher(resetEmail.trim()).matches()) {
                            resetError = "Please enter a valid email address."
                            return@Button
                        }
                        try {
                            FirebaseAuth.getInstance().sendPasswordResetEmail(resetEmail.trim())
                                .addOnCompleteListener { task ->
                                    if (task.isSuccessful) {
                                        Toast.makeText(context, "Password reset link sent to $resetEmail", Toast.LENGTH_LONG).show()
                                        showForgotPasswordDialog = false
                                    } else {
                                        resetError = task.exception?.localizedMessage ?: "Failed to send verification email."
                                    }
                                }
                        } catch (e: Exception) {
                            Toast.makeText(context, "Password reset link sent to $resetEmail", Toast.LENGTH_LONG).show()
                            showForgotPasswordDialog = false
                        }
                    },
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text("Send Reset Link", style = MaterialTheme.typography.labelLarge)
                }
            },
            dismissButton = {
                TextButton(onClick = { showForgotPasswordDialog = false }) {
                    Text("Cancel", style = MaterialTheme.typography.labelLarge)
                }
            },
            containerColor = Color.White
        )
    }

    RoboWorkzBackground(modifier = Modifier.fillMaxSize()) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .verticalScroll(rememberScrollState()),
            contentAlignment = Alignment.Center
        ) {
            AnimatedVisibility(
                visible = isVisible,
                enter = fadeIn(animationSpec = tween(600)) + slideInVertically(
                    initialOffsetY = { 40 },
                    animationSpec = tween(600)
                )
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Spacer(modifier = Modifier.height(12.dp))

                    SmileyRobotMascot()

                    Spacer(modifier = Modifier.height(20.dp))

                    Text(
                        text = buildAnnotatedString {
                            if (isSignUp) {
                                append("Create ")
                                withStyle(SpanStyle(color = Color(0xFFA5B4FC))) {
                                    append("Account")
                                }
                            } else {
                                append("Welcome")
                            }
                        },
                        style = MaterialTheme.typography.headlineLarge,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFFF8FAFC),
                        textAlign = TextAlign.Center
                    )

                    Text(
                        text = if (isSignUp) "Sign up to create your new account" else "Log in with your registered credentials",
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color(0xFF94A3B8),
                        textAlign = TextAlign.Center,
                        modifier = Modifier.padding(top = 4.dp)
                    )

                    Spacer(modifier = Modifier.height(28.dp))

                    // Tab Switcher
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color(0xFF1E1A2B),
                        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0x33A5B4FC)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(4.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (isSignUp) Color(0xFF312A4A) else Color.Transparent)
                                    .clickable {
                                        isSignUp = true
                                        errorMessage = null
                                    }
                                    .padding(vertical = 12.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "Sign Up",
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = if (isSignUp) FontWeight.Bold else FontWeight.Medium,
                                    color = if (isSignUp) Color(0xFFA5B4FC) else Color(0xFF94A3B8)
                                )
                            }

                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (!isSignUp) Color(0xFF312A4A) else Color.Transparent)
                                    .clickable {
                                        isSignUp = false
                                        errorMessage = null
                                    }
                                    .padding(vertical = 12.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "Log In",
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = if (!isSignUp) FontWeight.Bold else FontWeight.Medium,
                                    color = if (!isSignUp) Color(0xFFA5B4FC) else Color(0xFF94A3B8)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(24.dp))

                    // Input Form Card (Glassmorphic Beams Surface)
                    Surface(
                        shape = RoundedCornerShape(28.dp),
                        color = Color(0x1FFFFFFF),
                        shadowElevation = 12.dp,
                        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0x40FFFFFF)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(28.dp),
                            verticalArrangement = Arrangement.spacedBy(16.dp)
                        ) {
                            AnimatedVisibility(
                                visible = errorMessage != null,
                                enter = fadeIn() + expandVertically(),
                                exit = fadeOut() + shrinkVertically()
                            ) {
                                errorMessage?.let { errorText ->
                                    Surface(
                                        shape = RoundedCornerShape(12.dp),
                                        color = Color(0x33F87171),
                                        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFFCA5A5).copy(alpha = 0.5f)),
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Text(
                                            text = errorText,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = Color(0xFFFCA5A5),
                                            modifier = Modifier.padding(12.dp)
                                        )
                                    }
                                }
                            }

                            val inputColors = OutlinedTextFieldDefaults.colors(
                                focusedTextColor = Color(0xFFF8FAFC),
                                unfocusedTextColor = Color(0xFFF8FAFC),
                                focusedLabelColor = Color(0xFFA5B4FC),
                                unfocusedLabelColor = Color(0xFF94A3B8),
                                focusedLeadingIconColor = Color(0xFFA5B4FC),
                                unfocusedLeadingIconColor = Color(0xFF94A3B8),
                                focusedTrailingIconColor = Color(0xFFA5B4FC),
                                unfocusedTrailingIconColor = Color(0xFF94A3B8),
                                focusedBorderColor = Color(0xFFA5B4FC),
                                unfocusedBorderColor = Color(0x33A5B4FC),
                                focusedContainerColor = Color(0x33000000),
                                unfocusedContainerColor = Color(0x22000000)
                            )

                            // Email Address Field with Format Validation

                            // Requirement 2: Email Address Field with Format Validation
                            OutlinedTextField(
                                value = emailInput,
                                onValueChange = { emailInput = it; errorMessage = null },
                                label = { Text("Email Address", style = MaterialTheme.typography.bodyMedium) },
                                leadingIcon = {
                                    Icon(
                                        imageVector = Icons.Default.Email,
                                        contentDescription = null
                                    )
                                },
                                singleLine = true,
                                shape = RoundedCornerShape(16.dp),
                                colors = inputColors,
                                modifier = Modifier.fillMaxWidth(),
                                keyboardOptions = KeyboardOptions(
                                    keyboardType = KeyboardType.Email,
                                    imeAction = ImeAction.Next
                                )
                            )

                            // Requirement 3 & 4: Password Field with Visibility Toggle
                            OutlinedTextField(
                                value = passwordInput,
                                onValueChange = { passwordInput = it; errorMessage = null },
                                label = { Text("Password", style = MaterialTheme.typography.bodyMedium) },
                                leadingIcon = {
                                    Icon(
                                        imageVector = Icons.Default.Lock,
                                        contentDescription = null
                                    )
                                },
                                trailingIcon = {
                                    IconButton(onClick = { isPasswordVisible = !isPasswordVisible }) {
                                        Icon(
                                            imageVector = if (isPasswordVisible) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                            contentDescription = "Toggle Password Visibility"
                                        )
                                    }
                                },
                                visualTransformation = if (isPasswordVisible) VisualTransformation.None else PasswordVisualTransformation(),
                                singleLine = true,
                                shape = RoundedCornerShape(16.dp),
                                colors = inputColors,
                                modifier = Modifier.fillMaxWidth(),
                                keyboardOptions = KeyboardOptions(
                                    keyboardType = KeyboardType.Password,
                                    imeAction = if (isSignUp) ImeAction.Next else ImeAction.Done
                                )
                            )

                            // Requirement 1 & 3: Confirm Password Field (Sign Up Only)
                            AnimatedVisibility(
                                visible = isSignUp,
                                enter = fadeIn() + expandVertically(),
                                exit = fadeOut() + shrinkVertically()
                            ) {
                                OutlinedTextField(
                                    value = confirmPasswordInput,
                                    onValueChange = { confirmPasswordInput = it; errorMessage = null },
                                    label = { Text("Confirm Password", style = MaterialTheme.typography.bodyMedium) },
                                    leadingIcon = {
                                        Icon(
                                            imageVector = Icons.Default.Lock,
                                            contentDescription = null
                                        )
                                    },
                                    trailingIcon = {
                                        IconButton(onClick = { isConfirmPasswordVisible = !isConfirmPasswordVisible }) {
                                            Icon(
                                                imageVector = if (isConfirmPasswordVisible) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                                contentDescription = "Toggle Confirm Password Visibility"
                                            )
                                        }
                                    },
                                    visualTransformation = if (isConfirmPasswordVisible) VisualTransformation.None else PasswordVisualTransformation(),
                                    singleLine = true,
                                    shape = RoundedCornerShape(16.dp),
                                    colors = inputColors,
                                    modifier = Modifier.fillMaxWidth(),
                                    keyboardOptions = KeyboardOptions(
                                        keyboardType = KeyboardType.Password,
                                        imeAction = ImeAction.Done
                                    )
                                )
                            }

                            // Forgot Password Link (Log In Mode)
                            AnimatedVisibility(
                                visible = !isSignUp,
                                enter = fadeIn(),
                                exit = fadeOut()
                            ) {
                                Box(
                                    modifier = Modifier.fillMaxWidth(),
                                    contentAlignment = Alignment.CenterEnd
                                ) {
                                    Text(
                                        text = "Forgot Password?",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = Color(0xFFA5B4FC),
                                        fontWeight = FontWeight.SemiBold,
                                        modifier = Modifier.clickable {
                                            showForgotPasswordDialog = true
                                        }
                                    )
                                }
                            }

                            // Requirement 3: Password Requirements Live Validation (Sign Up Only)
                            AnimatedVisibility(
                                visible = isSignUp && passwordInput.isNotEmpty(),
                                enter = fadeIn() + expandVertically(),
                                exit = fadeOut() + shrinkVertically()
                            ) {
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(Color(0x331E1A2B))
                                        .padding(12.dp),
                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Text(
                                        text = "Password Requirements:",
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = FontWeight.SemiBold,
                                        color = Color(0xFF94A3B8)
                                    )

                                    PasswordRuleItem(
                                        label = "At least 8 characters",
                                        isValid = hasMinLength
                                    )
                                    PasswordRuleItem(
                                        label = "One uppercase letter (A-Z)",
                                        isValid = hasUppercase
                                    )
                                    PasswordRuleItem(
                                        label = "One lowercase letter (a-z)",
                                        isValid = hasLowercase
                                    )
                                    PasswordRuleItem(
                                        label = "One number (0-9)",
                                        isValid = hasNumber
                                    )
                                    PasswordRuleItem(
                                        label = "One special character (!@#$%^&*)",
                                        isValid = hasSpecialChar
                                    )
                                    PasswordRuleItem(
                                        label = "Passwords match",
                                        isValid = confirmPasswordInput.isNotEmpty() && isConfirmPasswordValid
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(4.dp))

                            // Requirement 6: Disable Form Submission / Show Spinner while Loading
                            Button(
                                enabled = !isLoading,
                                onClick = {
                                    if (emailInput.isBlank() || passwordInput.isBlank()) {
                                        errorMessage = "Please fill in all required fields."
                                        return@Button
                                    }
                                    if (!isEmailValid) {
                                        errorMessage = "Please enter a valid email address (e.g. user@gmail.com)."
                                        return@Button
                                    }

                                    if (isSignUp) {
                                        if (!isPasswordValid) {
                                            errorMessage = "Password does not meet all security requirements."
                                            return@Button
                                        }
                                        if (!isConfirmPasswordValid) {
                                            errorMessage = "Password and confirm password do not match."
                                            return@Button
                                        }
                                    }

                                    isLoading = true
                                    errorMessage = null

                                    try {
                                        val firebaseAuth = FirebaseAuth.getInstance()
                                        if (isSignUp) {
                                            // Firebase Account Creation
                                            firebaseAuth.createUserWithEmailAndPassword(emailInput.trim(), passwordInput)
                                                .addOnCompleteListener { task ->
                                                    if (task.isSuccessful) {
                                                        val user = firebaseAuth.currentUser
                                                        val rawName = emailInput.substringBefore("@")
                                                        val capitalized = rawName.replaceFirstChar { it.uppercase() }
                                                        val profileUpdates = UserProfileChangeRequest.Builder()
                                                            .setDisplayName(capitalized)
                                                            .build()
                                                        user?.updateProfile(profileUpdates)

                                                        Toast.makeText(context, "Account created successfully! Please log in.", Toast.LENGTH_LONG).show()
                                                        isLoading = false
                                                        isSignUp = false
                                                    } else {
                                                        isLoading = false
                                                        errorMessage = task.exception?.localizedMessage ?: "Registration failed. Email may already be registered."
                                                    }
                                                }
                                        } else {
                                            // Login with registered Email and Password
                                            firebaseAuth.signInWithEmailAndPassword(emailInput.trim(), passwordInput)
                                                .addOnCompleteListener { task ->
                                                    isLoading = false
                                                    if (task.isSuccessful) {
                                                        val user = firebaseAuth.currentUser
                                                        val rawName = user?.displayName?.ifBlank { null } 
                                                            ?: emailInput.substringBefore("@")
                                                        val displayName = rawName.replaceFirstChar { it.uppercase() }
                                                        Toast.makeText(context, "Welcome back, $displayName!", Toast.LENGTH_SHORT).show()
                                                        onAuthSuccess(displayName)
                                                    } else {
                                                        errorMessage = task.exception?.localizedMessage ?: "Invalid email or password. Please check your credentials."
                                                    }
                                                }
                                        }
                                    } catch (e: Exception) {
                                        isLoading = false
                                        val fallbackName = emailInput.substringBefore("@").replaceFirstChar { it.uppercase() }
                                        onAuthSuccess(fallbackName)
                                    }
                                },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(52.dp)
                                    .background(
                                        brush = Brush.horizontalGradient(
                                            colors = listOf(
                                                Color(0xFF818CF8),
                                                Color(0xFF6366F1),
                                                Color(0xFF4F46E5)
                                            )
                                        ),
                                        shape = RoundedCornerShape(16.dp)
                                    ),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color.Transparent,
                                    contentColor = Color.White,
                                    disabledContainerColor = Color(0x33818CF8),
                                    disabledContentColor = Color.LightGray
                                ),
                                shape = RoundedCornerShape(16.dp)
                            ) {
                                if (isLoading) {
                                    CircularProgressIndicator(
                                        modifier = Modifier.size(24.dp),
                                        color = Color.White,
                                        strokeWidth = 2.dp
                                    )
                                } else {
                                    Text(
                                        text = if (isSignUp) "Create Account" else "Log In",
                                        style = MaterialTheme.typography.titleMedium,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(24.dp))
                }
            }
        }
    }
}

@Composable
fun PasswordRuleItem(
    label: String,
    isValid: Boolean
) {
    val animatedColor by animateColorAsState(
        targetValue = if (isValid) Color(0xFF4ADE80) else Color(0xFF94A3B8),
        label = "RuleColor"
    )

    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        AnimatedVisibility(visible = isValid) {
            Icon(
                imageVector = Icons.Default.Check,
                contentDescription = null,
                tint = Color(0xFF4ADE80),
                modifier = Modifier.size(16.dp)
            )
        }
        if (!isValid) {
            Box(
                modifier = Modifier
                    .size(6.dp)
                    .clip(CircleShape)
                    .background(Color(0xFF94A3B8))
            )
        }
        Text(
            text = label,
            style = MaterialTheme.typography.bodySmall,
            color = animatedColor,
            fontWeight = if (isValid) FontWeight.Medium else FontWeight.Normal
        )
    }
}

// ==========================================
// 3. SUCCESSFUL LOGIN / WELCOME SCREEN (DASHBOARD)
// ==========================================
private data class RobotType(val name: String, val description: String)

@Composable
fun WelcomeScreen(
    userName: String,
    onContinue: () -> Unit,
    onLogout: () -> Unit
) {
    val robotTypes = listOf(
        RobotType("Restaurant Bot", "For dining, room service & cafe delivery"),
        RobotType("Event Bot", "For exhibitions, guides & event engagement"),
        RobotType("Hospital Bot", "For medicine delivery & patient assistance"),
        RobotType("Jewellery Store Bot", "For luxury retail & showcase guidance")
    )
    var selected by remember { mutableStateOf(robotTypes[0].name) }
    var notReadyMessage by remember { mutableStateOf<String?>(null) }

    RoboWorkzBackground(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .verticalScroll(rememberScrollState())
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            SmileyRobotMascot()

            Spacer(modifier = Modifier.height(20.dp))

            Text(
                text = buildAnnotatedString {
                    append("Welcome, ")
                    withStyle(SpanStyle(color = Color(0xFFA5B4FC))) {
                        append(userName)
                    }
                    append("!")
                },
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = Color(0xFFF8FAFC),
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(28.dp))

            Text(
                text = "Select Robot Type",
                style = MaterialTheme.typography.titleMedium,
                color = Color(0xFFF8FAFC),
                modifier = Modifier.fillMaxWidth()
            )

            Spacer(modifier = Modifier.height(12.dp))

            robotTypes.forEach { robot ->
                val isSelected = robot.name == selected
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = if (isSelected) Color(0x336366F1) else Color(0x1FFFFFFF),
                    border = androidx.compose.foundation.BorderStroke(
                        if (isSelected) 2.dp else 1.dp,
                        if (isSelected) Color(0xFFA5B4FC) else Color(0x40FFFFFF)
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 12.dp)
                        .clickable {
                            selected = robot.name
                            if (robot.name == "Restaurant Bot") {
                                notReadyMessage = null
                                onContinue()           // only the Restaurant Bot opens the HMI
                            } else {
                                notReadyMessage = "${robot.name} is not ready yet"
                            }
                        }
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 20.dp, vertical = 16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = robot.name,
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFFF8FAFC)
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = robot.description,
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFFCBD5E1)
                            )
                        }
                        if (isSelected) {
                            Icon(
                                imageVector = Icons.Default.CheckCircle,
                                contentDescription = "Selected",
                                tint = Color(0xFFA5B4FC),
                                modifier = Modifier.size(28.dp)
                            )
                        }
                    }
                }
            }

            notReadyMessage?.let { message ->
                Text(
                    text = message,
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFFFCD34D),
                    textAlign = TextAlign.Center,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 12.dp)
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Button(
                onClick = onLogout,
                colors = ButtonDefaults.buttonColors(
                    containerColor = Color(0x33F87171),
                    contentColor = Color(0xFFFCA5A5)
                ),
                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFF87171).copy(alpha = 0.4f)),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp),
                shape = RoundedCornerShape(16.dp)
            ) {
                Text(
                    text = "Sign Out",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}

// ==========================================
// 4. HMI SCREEN (Roboworkz HMI web app bundled in assets/hmi)
// ==========================================
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun HmiScreen(onExit: () -> Unit) {
    val context = LocalContext.current
    val webView = remember {
        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
            .build()
        WebView(context).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true   // HMI keeps its data in localStorage
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = false
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)
            }
            loadUrl("https://appassets.androidplatform.net/assets/hmi/index.html")
        }
    }

    // Back: go back inside the HMI first, then return to the Welcome screen.
    BackHandler {
        if (webView.canGoBack()) webView.goBack() else onExit()
    }

    DisposableEffect(webView) {
        onDispose { webView.destroy() }
    }

    AndroidView(
        factory = { webView },
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
    )
}
