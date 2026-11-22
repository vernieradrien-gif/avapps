package fr.adrien.enroute.data

import android.content.Context
import fr.adrien.enroute.Library
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import kotlinx.coroutines.withContext
import java.util.concurrent.ConcurrentHashMap

/** Accès aux contenus jw.org avec cache mémoire (+ cache disque via HttpCache). */
object Catalog {
    private class Entry<T>(val value: T, val time: Long = System.currentTimeMillis())

    private val categories = ConcurrentHashMap<String, Entry<JwCategory>>()
    private val bible = ConcurrentHashMap<String, List<BibleChapter>>()
    private val indexes = ConcurrentHashMap<String, Entry<List<JwCategoryRef>>>()
    @Volatile private var languages: List<JwLanguage>? = null

    private const val MEMORY_TTL = 3 * 3_600_000L

    fun init(context: Context) {
        Prefs.init(context)
        HttpCache.init(context)
    }

    suspend fun category(lang: String, key: String): JwCategory {
        val id = "$lang|$key"
        categories[id]?.takeIf { System.currentTimeMillis() - it.time < MEMORY_TTL }?.let { return it.value }
        val cat = withContext(Dispatchers.IO) { JwApi.category(lang, key) }
        categories[id] = Entry(cat)
        return cat
    }

    /** Médias d'une catégorie, dans l'ordre d'affichage. */
    suspend fun media(lang: String, key: String): List<JwMedia> {
        val m = category(lang, key).media
        return if (key == Library.MORNING_WORSHIP) m.sortedByDescending { it.published } else m
    }

    suspend fun languages(): List<JwLanguage> =
        languages ?: withContext(Dispatchers.IO) { JwApi.languages() }.also { languages = it }

    suspend fun bibleBook(lang: String, book: Int): List<BibleChapter> =
        bible["$lang|$book"] ?: withContext(Dispatchers.IO) { JwApi.bibleBook(lang, book) }
            .also { if (it.isNotEmpty()) bible["$lang|$book"] = it }

    /** Catégories déjà chargées en mémoire pour une langue (pour la recherche dans les titres). */
    fun loadedCategories(lang: String): List<JwCategory> =
        categories.filterKeys { it.startsWith("$lang|") }.values.map { it.value }

    /**
     * Index de toutes les catégories « lisibles » (Audio + Vidéos, jusqu'à 3 niveaux),
     * utilisé par la commande vocale pour retrouver « culte matinal », « films »…
     */
    suspend fun categoryIndex(lang: String): List<JwCategoryRef> {
        indexes[lang]?.takeIf { System.currentTimeMillis() - it.time < 24 * 3_600_000L }?.let { return it.value }
        val found = ConcurrentHashMap<String, JwCategoryRef>()
        val gate = Semaphore(4)
        suspend fun walk(key: String, depth: Int): Unit = coroutineScope {
            val cat = try { gate.withPermit { category(lang, key) } } catch (e: Exception) { return@coroutineScope }
            cat.subcategories.map { sub ->
                async {
                    if (found.putIfAbsent(sub.key, sub) == null && sub.type == "container" && depth < 3) {
                        walk(sub.key, depth + 1)
                    }
                }
            }.awaitAll()
        }
        coroutineScope {
            listOf("Audio", "VideoOnDemand").map { async { walk(it, 1) } }.awaitAll()
        }
        val list = found.values.toList()
        if (list.isNotEmpty()) indexes[lang] = Entry(list)
        return list
    }

    /** Précharge les raccourcis et l'index (lancé au démarrage du service). */
    suspend fun warmUp(lang: String) = coroutineScope {
        Library.SHORTCUTS.map { (key, _) -> async { runCatching { category(lang, key) } } }.awaitAll()
        runCatching { categoryIndex(lang) }
        Unit
    }
}
