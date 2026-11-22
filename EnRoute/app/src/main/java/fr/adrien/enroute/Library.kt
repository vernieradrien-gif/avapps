package fr.adrien.enroute

import android.net.Uri
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import fr.adrien.enroute.data.Bible
import fr.adrien.enroute.data.BibleChapter
import fr.adrien.enroute.data.Catalog
import fr.adrien.enroute.data.JwMedia
import fr.adrien.enroute.data.Prefs
import fr.adrien.enroute.data.Text
import kotlin.random.Random

/** File de lecture prête à jouer. */
data class Queue(
    val items: List<MediaItem>,
    val startIndex: Int,
    val shuffle: Boolean,
    val sourceId: String,
)

/**
 * Arborescence affichée dans Android Auto et dans l'appli, et conversion des identifiants
 * en éléments jouables.
 *
 * Identifiants :
 *   c|F|AudioOriginalSongs           dossier (catégorie jw.org)
 *   m|F|AudioOriginalSongs|<clé>     un média d'une catégorie
 *   all|F|AudioOriginalSongs|1       toute la catégorie (1 = aléatoire)
 *   bible|F                          livres de la Bible
 *   bb|F|43                          chapitres d'un livre
 *   bc|F|43|3                        un chapitre
 *   allb|F|43                        tout le livre
 */
object Library {
    const val ROOT = "root"
    const val TAB_SHORTCUTS = "tab_raccourcis"
    const val MORNING_WORSHIP = "VODPgmEvtMorningWorship"
    const val ORIGINAL_SONGS = "AudioOriginalSongs"

    val SHORTCUTS = listOf(
        ORIGINAL_SONGS to "Chansons originales",
        MORNING_WORSHIP to "Culte matinal",
        "SJJChorus" to "Cantiques (chantés)",
        "SJJInstrumental" to "Cantiques (instrumental)",
        "SJJMeetings" to "Cantiques (réunions)",
        "AudioChildrenSongs" to "Chants d'enfants",
        "AudioMonthlyPrograms" to "Émissions mensuelles",
        "DramaticBibleReadings" to "Lectures bibliques théâtrales",
        "Dramas" to "Représentations théâtrales",
    )

    /* ---------- Navigation ---------- */

    fun rootItem(): MediaItem = folder(ROOT, "En Route")

    suspend fun children(parentId: String): List<MediaItem> {
        val lang = Prefs.language
        if (parentId == ROOT) return listOf(
            folder(TAB_SHORTCUTS, "Raccourcis"),
            folder("c|$lang|Audio", "Audio"),
            folder("c|$lang|VideoOnDemand", "Vidéos"),
            folder("bible|$lang", "Bible"),
        )
        if (parentId == TAB_SHORTCUTS) return SHORTCUTS.map { (key, label) -> folder("c|$lang|$key", label) }

        val p = parentId.split('|')
        return when (p.getOrNull(0)) {
            "c" -> categoryChildren(p[1], p[2])
            "bible" -> (1..66).map { folder("bb|${p[1]}|$it", Bible.name(it)) }
            "bb" -> {
                val book = p[2].toInt()
                val chapters = Catalog.bibleBook(p[1], book)
                if (chapters.isEmpty()) emptyList()
                else listOf(action("allb|${p[1]}|$book", "Tout le livre", "${chapters.size} chapitres")) +
                    chapters.map { playableBrowse("bc|${p[1]}|$book|${it.track}", chapterTitle(it), "Bible audio", Text.duration(it.durationSec), null, false) }
            }
            else -> emptyList()
        }
    }

    private suspend fun categoryChildren(lang: String, key: String): List<MediaItem> {
        val cat = Catalog.category(lang, key)
        val out = mutableListOf<MediaItem>()
        cat.subcategories.forEach { out += folder("c|$lang|${it.key}", it.name, it.image) }
        val media = Catalog.media(lang, key)
        if (media.isNotEmpty()) {
            out += action("all|$lang|$key|0", "Tout lire", "${media.size} éléments")
            out += action("all|$lang|$key|1", "Lecture aléatoire", cat.name)
            media.forEach {
                out += playableBrowse("m|$lang|$key|${it.key}", it.title, cat.name,
                    Text.duration(it.durationSec), it.image, !it.hasAudioFile)
            }
        }
        return out
    }

    /* ---------- Lecture ---------- */

    /** Transforme un identifiant en file de lecture (la catégorie entière, en commençant au bon endroit). */
    suspend fun resolveQueue(id: String, inCar: Boolean): Queue? {
        val p = id.split('|')
        return when (p.getOrNull(0)) {
            "m" -> {
                val (lang, key, mediaKey) = Triple(p[1], p[2], p[3])
                val items = categoryItems(lang, key, inCar)
                val idx = items.indexOfFirst { it.mediaId == id }.coerceAtLeast(0)
                Queue(items, idx, false, "all|$lang|$key|0")
                    .takeIf { items.isNotEmpty() && mediaKey.isNotEmpty() }
            }
            "all" -> {
                val shuffle = p.getOrNull(3) == "1"
                val items = categoryItems(p[1], p[2], inCar)
                if (items.isEmpty()) null
                else Queue(items, if (shuffle) Random.nextInt(items.size) else 0, shuffle, id)
            }
            "c" -> folderQueue(p[1], p[2], inCar, shuffle = false)
            "bible" -> bookQueue(p[1], 1, 1)
            "bb", "allb" -> bookQueue(p[1], p[2].toInt(), 1)
            "bc" -> bookQueue(p[1], p[2].toInt(), p[3].toInt())
            else -> null
        }
    }

    /** Un seul élément (pour « ajouter à la file »). */
    suspend fun resolveSingle(id: String, inCar: Boolean): MediaItem? {
        val q = resolveQueue(id, inCar) ?: return null
        return if (id.startsWith("m|") || id.startsWith("bc|")) q.items.getOrNull(q.startIndex) else q.items.firstOrNull()
    }

    /** Un dossier entier : ses médias, ou ceux de ses sous-catégories (limité pour rester raisonnable). */
    suspend fun folderQueue(lang: String, key: String, inCar: Boolean, shuffle: Boolean): Queue? {
        var items = categoryItems(lang, key, inCar)
        if (items.isEmpty()) {
            val subs = Catalog.category(lang, key).subcategories.filter { it.type != "container" }.take(10)
            items = subs.flatMap { runCatching { categoryItems(lang, it.key, inCar) }.getOrDefault(emptyList()) }.take(500)
        }
        if (items.isEmpty()) return null
        return Queue(items, if (shuffle) Random.nextInt(items.size) else 0, shuffle, "c|$lang|$key")
    }

    suspend fun bookQueue(lang: String, book: Int, chapter: Int): Queue? {
        val chapters = Catalog.bibleBook(lang, book)
        if (chapters.isEmpty()) return null
        val items = chapters.map { bibleItem(lang, it) }
        val idx = chapters.indexOfFirst { it.track == chapter }.coerceAtLeast(0)
        return Queue(items, idx, false, "allb|$lang|$book")
    }

    private suspend fun categoryItems(lang: String, key: String, inCar: Boolean): List<MediaItem> {
        val cat = Catalog.category(lang, key)
        return Catalog.media(lang, key).map { playable(it, "m|$lang|$key|${it.key}", cat.name, inCar) }
    }

    /**
     * Choix du fichier :
     *  - audio s'il existe ;
     *  - sinon vidéo : en voiture la plus petite résolution (la piste image est de toute façon
     *    désactivée, on économise les données), sur le téléphone jusqu'à 720p.
     */
    fun playable(m: JwMedia, id: String, artist: String, inCar: Boolean): MediaItem {
        val audio = m.files.firstOrNull { it.isAudio }
        val videos = m.files.filter { it.isVideo }.let { v -> v.filter { !it.subtitled }.ifEmpty { v } }
        val file = audio
            ?: if (inCar) videos.minBy { it.height }
            else videos.filter { it.height <= 720 }.maxByOrNull { it.height } ?: videos.minBy { it.height }
        val isVideo = audio == null
        return MediaItem.Builder()
            .setMediaId(id)
            .setUri(file.url)
            .setMediaMetadata(
                metadata(m.title, artist, null, m.image, browsable = false, playable = true, video = isVideo)
            )
            .build()
    }

    private fun bibleItem(lang: String, c: BibleChapter): MediaItem =
        MediaItem.Builder()
            .setMediaId("bc|$lang|${c.book}|${c.track}")
            .setUri(c.url)
            .setMediaMetadata(metadata(chapterTitle(c), "Bible audio", null, null, browsable = false, playable = true, video = false))
            .build()

    private fun chapterTitle(c: BibleChapter) = "${Bible.name(c.book)} ${c.track}"

    /* ---------- Fabrication des éléments ---------- */

    fun folder(id: String, title: String, image: String? = null): MediaItem =
        MediaItem.Builder().setMediaId(id)
            .setMediaMetadata(metadata(title, null, null, image, browsable = true, playable = false, video = false))
            .build()

    fun action(id: String, title: String, subtitle: String?): MediaItem =
        MediaItem.Builder().setMediaId(id)
            .setMediaMetadata(metadata(title, null, subtitle, null, browsable = false, playable = true, video = false, playlist = true))
            .build()

    fun playableBrowse(id: String, title: String, artist: String?, subtitle: String?, image: String?, video: Boolean): MediaItem =
        MediaItem.Builder().setMediaId(id)
            .setMediaMetadata(metadata(title, artist, subtitle ?: artist, image, browsable = false, playable = true, video = video))
            .build()

    private fun metadata(
        title: String, artist: String?, subtitle: String?, image: String?,
        browsable: Boolean, playable: Boolean, video: Boolean, playlist: Boolean = false,
    ): MediaMetadata = MediaMetadata.Builder()
        .setTitle(title)
        .setDisplayTitle(title)
        .setArtist(artist)
        .setSubtitle(subtitle)
        .setArtworkUri(image?.let(Uri::parse))
        .setIsBrowsable(browsable)
        .setIsPlayable(playable)
        .setMediaType(
            when {
                browsable -> MediaMetadata.MEDIA_TYPE_FOLDER_MIXED
                playlist -> MediaMetadata.MEDIA_TYPE_PLAYLIST
                video -> MediaMetadata.MEDIA_TYPE_VIDEO
                else -> MediaMetadata.MEDIA_TYPE_MUSIC
            }
        )
        .build()
}
