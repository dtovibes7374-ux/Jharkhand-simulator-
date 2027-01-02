package com.abhishagaming.jharkhandlife

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Message
import android.os.SystemClock
import android.view.View
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ProgressBar
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var splashContainer: FrameLayout
    private lateinit var splashProgress: ProgressBar
    private var lastBackPressMs = 0L
    private var splashDismissed = false

    companion object {
        private const val GAME_URL = "https://appassets.androidplatform.net/assets/www/index.html"
        private const val EXIT_DOUBLE_TAP_MS = 2000L
        private const val SPLASH_FALLBACK_MS = 8000L
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Keep screen awake during gameplay and allow edge-to-edge landscape rendering around display cutouts.
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            window.attributes.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }

        setContentView(R.layout.activity_main)
        applyImmersiveFullscreen()

        webView = findViewById(R.id.gameWebView)
        splashContainer = findViewById(R.id.splashContainer)
        splashProgress = findViewById(R.id.splashProgress)

        // Serve bundled Vite dist/ offline over HTTPS origin so ES modules, WebGL2, Audio, and localStorage work reliably.
        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.setBackgroundColor(Color.parseColor("#0D1117"))
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)
        webView.overScrollMode = View.OVER_SCROLL_NEVER
        webView.isVerticalScrollBarEnabled = false
        webView.isHorizontalScrollBarEnabled = false

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            mediaPlaybackRequiresUserGesture = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
            useWideViewPort = true
            loadWithOverviewMode = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            setSupportMultipleWindows(true)
            textZoom = 100
        }

        webView.addJavascriptInterface(AndroidAppBridge(), "JharkhandAndroid")

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                splashProgress.progress = newProgress
            }

            override fun onCreateWindow(
                view: WebView?,
                isDialog: Boolean,
                isUserGesture: Boolean,
                resultMsg: Message?
            ): Boolean {
                val transport = resultMsg?.obj as? WebView.WebViewTransport ?: return false
                val tempWebView = WebView(this@MainActivity)
                tempWebView.webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(
                        v: WebView?,
                        request: WebResourceRequest
                    ): Boolean {
                        return try {
                            openExternalIfNeeded(request.url)
                        } finally {
                            v?.destroy()
                        }
                    }
                }
                tempWebView.postDelayed({ runCatching { tempWebView.destroy() } }, 5000L)
                transport.webView = tempWebView
                resultMsg.sendToTarget()
                return true
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest
            ): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }

            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest
            ): Boolean {
                return openExternalIfNeeded(request.url)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                dismissSplash()
            }

            override fun onRenderProcessGone(
                view: WebView?,
                detail: RenderProcessGoneDetail?
            ): Boolean {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !isFinishing && !isDestroyed) {
                    Toast.makeText(
                        this@MainActivity,
                        "Graphics memory reset — reloading JHARKHAND LIFE...",
                        Toast.LENGTH_SHORT
                    ).show()
                    recreate()
                    return true
                }
                return super.onRenderProcessGone(view, detail)
            }
        }

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
            splashDismissed = true
            splashContainer.visibility = View.GONE
        } else {
            webView.loadUrl(GAME_URL)
            // Guarantee splash never gets permanently stuck on slow devices.
            webView.postDelayed({ dismissSplash() }, SPLASH_FALLBACK_MS)
        }

        setupBackNavigation()
    }

    private fun dismissSplash() {
        if (splashDismissed || isFinishing || isDestroyed) return
        splashDismissed = true
        splashContainer.animate()
            .alpha(0f)
            .setDuration(420)
            .withEndAction { splashContainer.visibility = View.GONE }
            .start()
    }

    private fun openExternalIfNeeded(uri: Uri?): Boolean {
        if (uri == null) return false
        val host = uri.host?.lowercase() ?: return false
        if (host == "appassets.androidplatform.net") {
            return false
        }
        val scheme = uri.scheme?.lowercase() ?: return false
        if (scheme == "http" || scheme == "https" || scheme == "intent") {
            return try {
                val intent = Intent(Intent.ACTION_VIEW, uri).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                startActivity(intent)
                true
            } catch (_: Exception) {
                Toast.makeText(
                    this,
                    "Link open nahi ho saka. Internet ya browser check karein.",
                    Toast.LENGTH_SHORT
                ).show()
                true
            }
        }
        return false
    }

    private inner class AndroidAppBridge {
        @JavascriptInterface
        fun exitApp() {
            runOnUiThread {
                CookieManager.getInstance().flush()
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                    finishAndRemoveTask()
                } else {
                    finishAffinity()
                }
            }
        }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                // Ask the game to close any open modal/phone/drone/pause screen first.
                webView.evaluateJavascript(
                    "(window.__jharkhandHandleBackButton ? window.__jharkhandHandleBackButton() : false)"
                ) { result ->
                    if (isFinishing || isDestroyed) return@evaluateJavascript
                    if (result == "true") {
                        return@evaluateJavascript
                    }
                    val now = SystemClock.elapsedRealtime()
                    if (now - lastBackPressMs < EXIT_DOUBLE_TAP_MS) {
                        isEnabled = false
                        finish()
                    } else {
                        lastBackPressMs = now
                        Toast.makeText(
                            this@MainActivity,
                            "Press Back again to exit JHARKHAND LIFE",
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                }
            }
        })
    }

    private fun applyImmersiveFullscreen() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            applyImmersiveFullscreen()
        }
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        webView.resumeTimers()
        applyImmersiveFullscreen()
    }

    override fun onPause() {
        CookieManager.getInstance().flush()
        webView.onPause()
        webView.pauseTimers()
        super.onPause()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        (webView.parent as? ViewGroup)?.removeView(webView)
        webView.stopLoading()
        webView.destroy()
        super.onDestroy()
    }
}
