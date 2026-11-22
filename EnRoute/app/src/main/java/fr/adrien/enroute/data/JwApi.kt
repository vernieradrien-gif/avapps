package fr.adrien.enroute.data

import fr.adrien.enroute.Library
import org.json.JSONArray
import org.json.JSONObject

/* ---------- Modèles ---------- */

data class JwFile(
    val url: String,
    val mime: String,
    val label: String,
    val height: Int,      // 240, 360, 480, 720… (0 pour l'audio)
    val subtitled: Boolean,
) {
    val isAudio get() = mime.startsWith("audio")
    val isVideo get() = mime.startsWith("video")
}

data class JwMedia(
    val key: String,
    val title: String,
    val published: String,
    val durationSec: Double,
    val image: String?,
    val files: List<JwFile>,
) {
    val hasAudioFile get() = files.any { it.isAudio }
}

data class JwCategoryRef(val key: String, val name: String, val type: String, val image: String?)

data class JwCategory(
    val key: String,
    val name: String,
    val type: String,
    val image: String?,
    val subcategories: List<JwCategoryRef>,
    val media: List<JwMedia>,
)

data class JwLanguage(val code: String, val name: String, val vernacular: String)

data class BibleChapter(val book: Int, val track: Int, val url: String, val durationSec: Double)

/* ---------- API publiques utilisées par jw.org ---------- */

object JwApi {
    private const val MEDIATOR = "https://b.jw-cdn.org/apis/mediator/v1"
    private const val PUB_MEDIA = "https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS"

    private const val HOUR = 3_600_000L

    fun category(lang: String, key: String): JwCategory {
        // Le culte matinal change tous les jours ouvrés : cache plus court.
        val maxAge = if (key == Library.MORNING_WORSHIP) 3 * HOUR else 24 * HOUR
        val json = HttpCache.get("$MEDIATOR/categories/$lang/$key?detailed=0", maxAge)
        return parseCategory(JSONObject(json).getJSONObject("category"))
    }

    fun languages(): List<JwLanguage> {
        val json = HttpCache.get("$MEDIATOR/languages/F/all", 7 * 24 * HOUR)
        return JSONObject(json).getJSONArray("languages").objects()
            .filter { !it.optBoolean("isSignLanguage") }
            .map { JwLanguage(it.str("code"), it.str("name"), it.str("vernacular")) }
            .filter { it.code.isNotBlank() }
            .sortedBy { Text.norm(it.name) }
    }

    /** Chapitres audio d'un livre de la Bible (Traduction du monde nouveau). */
    fun bibleBook(lang: String, book: Int): List<BibleChapter> {
        val url = "$PUB_MEDIA?pub=nwt&langwritten=$lang&fileformat=MP3&output=json&booknum=$book"
        val json = JSONObject(HttpCache.get(url, 7 * 24 * HOUR))
        val mp3 = json.optJSONObject("files")?.optJSONObject(lang)?.optJSONArray("MP3") ?: return emptyList()
        return mp3.objects()
            .filter { it.optInt("booknum") == book && it.optInt("track") > 0 }
            .mapNotNull { o ->
                val fileUrl = o.optJSONObject("file")?.str("url").orEmpty()
                if (fileUrl.isBlank()) null
                else BibleChapter(book, o.optInt("track"), fileUrl, o.optDouble("duration", 0.0))
            }
            .distinctBy { it.track }
            .sortedBy { it.track }
    }

    /* ---------- Parsing ---------- */

    private fun parseCategory(c: JSONObject): JwCategory {
        val subs = c.optJSONArray("subcategories")?.objects().orEmpty().map {
            JwCategoryRef(it.str("key"), it.str("name"), it.str("type"), pickImage(it.optJSONObject("images")))
        }
        val media = c.optJSONArray("media")?.objects().orEmpty().mapNotNull(::parseMedia)
        return JwCategory(c.str("key"), c.str("name"), c.str("type"), pickImage(c.optJSONObject("images")), subs, media)
    }

    private fun parseMedia(o: JSONObject): JwMedia? {
        val files = o.optJSONArray("files")?.objects().orEmpty().map { f ->
            val label = f.str("label")
            JwFile(
                url = f.str("progressiveDownloadURL"),
                mime = f.str("mimetype"),
                label = label,
                height = Regex("(\\d+)p").find(label)?.groupValues?.get(1)?.toIntOrNull() ?: 0,
                subtitled = f.optBoolean("subtitled"),
            )
        }.filter { it.url.isNotBlank() && (it.isAudio || it.isVideo) }
        if (files.isEmpty()) return null
        val key = o.str("naturalKey").ifBlank { o.str("guid") }
        return JwMedia(
            key = key,
            title = o.str("title"),
            published = o.str("firstPublished"),
            durationSec = o.optDouble("duration", 0.0),
            image = pickImage(o.optJSONObject("images")),
            files = files,
        )
    }

    private fun pickImage(images: JSONObject?): String? {
        if (images == null) return null
        for (ratio in listOf("sqr", "wss", "lsr", "pnr", "cvr")) {
            val sizes = images.optJSONObject(ratio) ?: continue
            for (size in listOf("lg", "md", "sm", "xl", "xs")) {
                val u = sizes.str(size)
                if (u.startsWith("http")) return u
            }
        }
        return null
    }
}

/* ---------- utilitaires JSON ---------- */

internal fun JSONArray.objects(): List<JSONObject> =
    (0 until length()).mapNotNull { optJSONObject(it) }

/** optString renvoie "null" pour une valeur JSON null : on corrige. */
internal fun JSONObject.str(name: String): String =
    if (isNull(name)) "" else optString(name, "")
