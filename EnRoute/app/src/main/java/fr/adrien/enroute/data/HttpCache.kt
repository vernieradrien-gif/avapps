package fr.adrien.enroute.data

import android.content.Context
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

/**
 * Téléchargement JSON avec cache disque.
 * Si le réseau tombe (tunnel, zone blanche), on ressert la dernière version connue.
 */
object HttpCache {
    private lateinit var dir: File

    fun init(context: Context) {
        if (!::dir.isInitialized) dir = File(context.cacheDir, "jw").apply { mkdirs() }
    }

    fun get(url: String, maxAgeMs: Long): String {
        val file = File(dir, sha1(url))
        if (file.exists() && System.currentTimeMillis() - file.lastModified() < maxAgeMs) {
            return file.readText()
        }
        return try {
            val text = download(url)
            val tmp = File(dir, file.name + ".tmp")
            tmp.writeText(text)
            tmp.renameTo(file)
            text
        } catch (e: Exception) {
            if (file.exists()) file.readText() else throw e
        }
    }

    private fun download(url: String): String {
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 15_000
        c.readTimeout = 30_000
        c.setRequestProperty("User-Agent", "EnRoute/1.0 (Android; usage personnel)")
        try {
            if (c.responseCode !in 200..299) throw IOException("HTTP ${c.responseCode} pour $url")
            return c.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
        } finally {
            c.disconnect()
        }
    }

    private fun sha1(s: String): String =
        MessageDigest.getInstance("SHA-1").digest(s.toByteArray()).joinToString("") { "%02x".format(it) }
}
