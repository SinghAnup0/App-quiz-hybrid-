package `in`.parikshawala.app

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.webkit.JavascriptInterface
import org.json.JSONObject
import java.security.MessageDigest

/**
 * Exposed inside WebView as `window.ParikshawalaAndroid`.
 */
class AppBridge(
    private val context: Context,
    private val updater: UiUpdater,
    private val onManualUpdateCheck: () -> Unit
) {

    @SuppressLint("HardwareIds")
    @JavascriptInterface
    fun getDeviceId(): String {
        val raw = Settings.Secure.getString(context.contentResolver, Settings.Secure.ANDROID_ID)
            ?: "unknown-device"
        val hash = MessageDigest.getInstance("SHA-256")
            .digest("parikshawala:$raw".toByteArray(Charsets.UTF_8))
            .joinToString("") { "%02X".format(it) }
            .take(12)
        return "PW-${hash.substring(0, 4)}-${hash.substring(4, 8)}-${hash.substring(8, 12)}"
    }

    @JavascriptInterface
    fun getAppInfo(): String {
        return JSONObject().apply {
            put("isAndroid", true)
            put("versionName", BuildConfig.VERSION_NAME)
            put("uiVersion", updater.currentVersion())
            put("githubManifestUrl", BuildConfig.GITHUB_MANIFEST_URL)
            put("driveManifestUrl", BuildConfig.DRIVE_MANIFEST_URL)
        }.toString()
    }

    @JavascriptInterface
    fun checkForUpdate() {
        onManualUpdateCheck()
    }

    @JavascriptInterface
    fun setManifestOverride(url: String) {
        if (url.isBlank() || url.startsWith("https://")) {
            updater.setManifestOverride(url)
        }
    }

    @JavascriptInterface
    fun shareText(text: String, title: String) {
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, text)
            putExtra(Intent.EXTRA_SUBJECT, title)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(Intent.createChooser(intent, title).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
}
