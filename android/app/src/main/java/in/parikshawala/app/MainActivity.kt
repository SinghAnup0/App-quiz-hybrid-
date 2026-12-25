package `in`.parikshawala.app

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.MimeTypeMap
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.webkit.WebViewAssetLoader
import kotlinx.coroutines.launch
import java.io.File

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var updater: UiUpdater
    private var fileUploadCallback: ValueCallback<Array<Uri>>? = null

    private val filePickerLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val uris = if (result.resultCode == RESULT_OK) {
                WebChromeClient.FileChooserParams.parseResult(result.resultCode, result.data)
            } else {
                null
            }
            fileUploadCallback?.onReceiveValue(uris)
            fileUploadCallback = null
        }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        updater = UiUpdater(this)

        webView = WebView(this)
        setContentView(webView)

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/ui/", LocalStoragePathHandler(updater.activeDir))
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = true
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
            userAgentString = "$userAgentString ParikshawalaApp/${BuildConfig.VERSION_NAME}"
        }

        webView.addJavascriptInterface(
            AppBridge(this, updater) { runUpdateCheck(manual = true) },
            "ParikshawalaAndroid"
        )

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val url = request.url.toString()
                if (url.startsWith("https://appassets.androidplatform.net/")) return false
                // Allow Firebase Auth popup/OAuth hosts inside WebView or open external links
                if (url.startsWith("https://") &&
                    (url.contains("firebaseapp.com") || url.contains("accounts.google.com"))
                ) {
                    return false
                }
                return try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                    true
                } catch (_: Exception) {
                    false
                }
            }
        }

        // Enable native Android file picker so Settings -> Upload Excel / CSV works directly
        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView,
                callback: ValueCallback<Array<Uri>>,
                params: FileChooserParams
            ): Boolean {
                fileUploadCallback?.onReceiveValue(null)
                fileUploadCallback = callback
                return try {
                    val intent = params.createIntent()
                    filePickerLauncher.launch(intent)
                    true
                } catch (_: Exception) {
                    fileUploadCallback = null
                    Toast.makeText(this@MainActivity, "Could not open file picker", Toast.LENGTH_SHORT).show()
                    false
                }
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) webView.goBack() else finish()
            }
        })

        lifecycleScope.launch {
            val ok = updater.ensureSeededFromAssets()
            if (ok) {
                webView.loadUrl("https://appassets.androidplatform.net/ui/index.html")
                runUpdateCheck(manual = false)
            } else {
                Toast.makeText(
                    this@MainActivity,
                    "Missing bundled ui.zip asset",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }

    private fun runUpdateCheck(manual: Boolean) {
        lifecycleScope.launch {
            val result = updater.checkAndApplyUpdate()
            if (result.updated) {
                Toast.makeText(this@MainActivity, result.message, Toast.LENGTH_SHORT).show()
                webView.reload()
            } else if (manual) {
                Toast.makeText(this@MainActivity, result.message, Toast.LENGTH_SHORT).show()
            }
        }
    }

    override fun onDestroy() {
        fileUploadCallback?.onReceiveValue(null)
        webView.destroy()
        super.onDestroy()
    }

    /** Serves files from internal ui_active/ safely under https://appassets.androidplatform.net/ui/ */
    private class LocalStoragePathHandler(
        private val rootDir: File
    ) : WebViewAssetLoader.PathHandler {
        override fun handle(path: String): WebResourceResponse? {
            val rel = path.trimStart('/').ifBlank { "index.html" }
            val file = File(rootDir, rel)
            val rootCanonical = rootDir.canonicalPath + File.separator
            if (!file.canonicalPath.startsWith(rootCanonical) || !file.isFile) {
                return null
            }
            val ext = file.extension.lowercase()
            val mime = when (ext) {
                "html" -> "text/html"
                "css" -> "text/css"
                "js" -> "application/javascript"
                "json" -> "application/json"
                "csv" -> "text/csv"
                "tsv" -> "text/tab-separated-values"
                "svg" -> "image/svg+xml"
                "png" -> "image/png"
                "jpg", "jpeg" -> "image/jpeg"
                "webp" -> "image/webp"
                else -> MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext) ?: "application/octet-stream"
            }
            val encoding = if (mime.startsWith("image/") && !mime.contains("svg")) null else "UTF-8"
            return WebResourceResponse(mime, encoding, file.inputStream())
        }
    }
}
