package `in`.parikshawala.app

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.File
import java.io.FileOutputStream
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.zip.ZipInputStream

/**
 * Downloads & safely installs web-app UI updates from GitHub (primary)
 * with optional Google Drive fallback. Falls back cleanly to bundled assets/ui.zip.
 */
class UiUpdater(private val context: Context) {

    data class UpdateResult(
        val updated: Boolean,
        val source: String,
        val version: String,
        val message: String
    )

    private val prefs = context.getSharedPreferences("pw_updater", Context.MODE_PRIVATE)
    val activeDir: File = File(context.filesDir, "ui_active")
    private val stagingDir: File = File(context.filesDir, "ui_staging")
    private val backupDir: File = File(context.filesDir, "ui_prev")
    private val tmpZip: File = File(context.cacheDir, "ui_download.zip")

    fun currentVersion(): String = prefs.getString("ui_version", "0.0.0") ?: "0.0.0"

    fun getManifestCandidates(): List<Pair<String, String>> {
        val list = mutableListOf<Pair<String, String>>()
        val overrideUrl = prefs.getString("manifest_override", "").orEmpty().trim()
        if (overrideUrl.startsWith("https://")) {
            list.add("Custom" to overrideUrl)
        }
        if (BuildConfig.GITHUB_MANIFEST_URL.startsWith("https://")) {
            list.add("GitHub" to BuildConfig.GITHUB_MANIFEST_URL)
        }
        if (BuildConfig.DRIVE_MANIFEST_URL.startsWith("https://")) {
            list.add("Google Drive" to BuildConfig.DRIVE_MANIFEST_URL)
        }
        return list
    }

    fun setManifestOverride(url: String) {
        prefs.edit().putString("manifest_override", url.trim()).apply()
    }

    /** Guarantee activeDir contains a working offline UI on first launch. */
    suspend fun ensureSeededFromAssets(): Boolean = withContext(Dispatchers.IO) {
        val indexFile = File(activeDir, "index.html")
        if (indexFile.isFile) return@withContext true
        try {
            if (stagingDir.exists()) stagingDir.deleteRecursively()
            stagingDir.mkdirs()
            context.assets.open("ui.zip").use { input ->
                unzipSafely(input, stagingDir)
            }
            swapStagingIntoActive()
            val manifestFile = File(activeDir, "manifest.json")
            if (manifestFile.isFile) {
                val ver = JSONObject(manifestFile.readText()).optString("version", "1.0.0")
                prefs.edit().putString("ui_version", ver).apply()
            }
            true
        } catch (_: Exception) {
            false
        }
    }

    /** Check GitHub first, then Google Drive fallback. Installs atomically only if newer. */
    suspend fun checkAndApplyUpdate(): UpdateResult = withContext(Dispatchers.IO) {
        val localVer = currentVersion()
        val candidates = getManifestCandidates()
        var lastError = "No update sources configured."

        for ((sourceName, manifestUrl) in candidates) {
            try {
                val manifestText = fetchText(manifestUrl)
                val json = JSONObject(manifestText)
                val remoteVer = json.optString("version", "0.0.0")

                if (!isNewerVersion(remoteVer, localVer)) {
                    return@withContext UpdateResult(
                        updated = false,
                        source = sourceName,
                        version = localVer,
                        message = "Already up to date (v$localVer)"
                    )
                }

                val uiUrl = json.optString("uiUrl", "").ifBlank {
                    resolveSiblingUrl(manifestUrl, json.optString("uiBundle", "ui.zip"))
                }
                val expectedSha = json.optString("sha256", "").trim().lowercase()

                downloadFile(uiUrl, tmpZip)
                if (expectedSha.isNotEmpty()) {
                    val actualSha = sha256(tmpZip)
                    if (actualSha != expectedSha) {
                        tmpZip.delete()
                        throw SecurityException("SHA-256 checksum mismatch for ui.zip")
                    }
                }

                if (stagingDir.exists()) stagingDir.deleteRecursively()
                stagingDir.mkdirs()
                tmpZip.inputStream().use { input -> unzipSafely(input, stagingDir) }
                tmpZip.delete()

                if (!File(stagingDir, "index.html").isFile) {
                    stagingDir.deleteRecursively()
                    throw IllegalStateException("Downloaded ui.zip missing index.html")
                }

                swapStagingIntoActive()
                prefs.edit()
                    .putString("ui_version", remoteVer)
                    .putString("ui_source", sourceName)
                    .apply()

                return@withContext UpdateResult(
                    updated = true,
                    source = sourceName,
                    version = remoteVer,
                    message = "Updated to v$remoteVer from $sourceName"
                )
            } catch (e: Exception) {
                lastError = "$sourceName: ${e.message ?: "failed"}"
            }
        }

        UpdateResult(
            updated = false,
            source = "Offline",
            version = localVer,
            message = "Kept offline v$localVer ($lastError)"
        )
    }

    private fun swapStagingIntoActive() {
        if (backupDir.exists()) backupDir.deleteRecursively()
        if (activeDir.exists()) {
            activeDir.renameTo(backupDir)
        }
        val moved = stagingDir.renameTo(activeDir)
        if (!moved && backupDir.exists()) {
            backupDir.renameTo(activeDir)
            throw IllegalStateException("Failed to swap UI bundle atomically")
        }
        if (backupDir.exists()) backupDir.deleteRecursively()
    }

    private fun unzipSafely(input: InputStream, targetDir: File) {
        val targetCanonical = targetDir.canonicalPath + File.separator
        ZipInputStream(BufferedInputStream(input)).use { zis ->
            var entry = zis.nextEntry
            while (entry != null) {
                val outFile = File(targetDir, entry.name)
                if (!outFile.canonicalPath.startsWith(targetCanonical)) {
                    throw SecurityException("Blocked unsafe zip path: ${entry.name}")
                }
                if (entry.isDirectory) {
                    outFile.mkdirs()
                } else {
                    outFile.parentFile?.mkdirs()
                    FileOutputStream(outFile).use { fos ->
                        zis.copyTo(fos)
                    }
                }
                zis.closeEntry()
                entry = zis.nextEntry
            }
        }
    }

    private fun fetchText(urlStr: String): String {
        val conn = openConn(urlStr)
        try {
            val code = conn.responseCode
            if (code !in 200..299) throw IllegalStateException("HTTP $code")
            return conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
        } finally {
            conn.disconnect()
        }
    }

    private fun downloadFile(urlStr: String, dest: File) {
        val conn = openConn(urlStr)
        try {
            val code = conn.responseCode
            if (code !in 200..299) throw IllegalStateException("HTTP $code")
            conn.inputStream.use { input ->
                FileOutputStream(dest).use { output ->
                    input.copyTo(output)
                }
            }
        } finally {
            conn.disconnect()
        }
    }

    private fun openConn(urlStr: String): HttpURLConnection {
        val conn = URL(urlStr).openConnection() as HttpURLConnection
        conn.instanceFollowRedirects = true
        conn.connectTimeout = 10_000
        conn.readTimeout = 20_000
        conn.useCaches = false
        conn.setRequestProperty("Cache-Control", "no-cache")
        conn.setRequestProperty("User-Agent", "ParikshawalaAndroid/${BuildConfig.VERSION_NAME}")
        return conn
    }

    private fun resolveSiblingUrl(manifestUrl: String, fileName: String): String {
        val clean = manifestUrl.substringBefore("?")
        val base = clean.substringBeforeLast("/")
        return "$base/$fileName"
    }

    private fun sha256(file: File): String {
        val md = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buf = ByteArray(8192)
            var read = input.read(buf)
            while (read > 0) {
                md.update(buf, 0, read)
                read = input.read(buf)
            }
        }
        return md.digest().joinToString("") { "%02x".format(it) }
    }

    private fun isNewerVersion(remote: String, local: String): Boolean {
        val r = remote.trim().lstripV().split(".").map { it.toIntOrNull() ?: 0 }
        val l = local.trim().lstripV().split(".").map { it.toIntOrNull() ?: 0 }
        for (i in 0 until maxOf(r.size, l.size)) {
            val rv = r.getOrElse(i) { 0 }
            val lv = l.getOrElse(i) { 0 }
            if (rv != lv) return rv > lv
        }
        return false
    }

    private fun String.lstripV(): String = if (startsWith("v", ignoreCase = true)) substring(1) else this
}
