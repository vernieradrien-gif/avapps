package fr.adrien.enroute.voice

import androidx.media3.common.MediaItem
import fr.adrien.enroute.Library
import fr.adrien.enroute.Queue
import fr.adrien.enroute.data.Bible
import fr.adrien.enroute.data.Catalog
import fr.adrien.enroute.data.JwCategoryRef
import fr.adrien.enroute.data.Prefs
import fr.adrien.enroute.data.Text

/**
 * Transforme une phrase en file de lecture.
 * Exemples :
 *   "mets les musiques originales en mode aléatoire"
 *   "le dernier culte matinal"
 *   "cantique 45 en instrumental"
 *   "les chansons originales en anglais"
 *   "lis Jean chapitre 3"
 */
object VoiceResolver {

    private val SHUFFLE = listOf(
        "en mode aleatoire", "mode aleatoire", "en aleatoire", "aleatoirement", "aleatoire",
        "au hasard", "melangees", "melanges", "melange", "dans le desordre",
        "on shuffle", "shuffled", "shuffle", "at random", "random",
    )

    private val FILLER = setOf(
        "mets", "met", "mettre", "mais", "joue", "jouer", "lance", "lancer", "ecoute", "ecouter",
        "passe", "passer", "lis", "lire", "fais", "moi", "me", "m", "stp", "svp", "s", "il", "te", "plait",
        "please", "play", "put", "start", "on", "sur", "en", "route", "enroute", "le", "la", "les", "l",
        "un", "une", "des", "du", "de", "d", "the", "some", "a", "au", "aux", "et", "and", "mode",
        "avec", "with", "version", "dernier", "derniere", "latest", "last", "nouveau", "nouvelle",
    )

    /** Ordre important : du plus précis au plus général. */
    private val ALIASES: List<Pair<String, List<String>>> = listOf(
        "SJJInstrumental" to listOf("instrumental", "instrumentaux", "instrumentale", "instrumentales",
            "piano", "orchestre", "orchestral", "orchestrale", "orchestrales"),
        "SJJMeetings" to listOf("cantiques des reunions", "cantiques de reunion", "cantiques reunion",
            "version reunion", "meeting songs"),
        Library.MORNING_WORSHIP to listOf("culte matinal", "cultes matinaux", "culte du matin",
            "morning worship", "culte"),
        "AudioChildrenSongs" to listOf("chants d enfants", "chants pour enfants", "chansons pour enfants",
            "chansons d enfants", "enfants", "children songs", "kids"),
        "KingdomMelodies" to listOf("melodies du royaume", "kingdom melodies", "melodies"),
        "AudioInternationalMusic" to listOf("musique internationale", "musiques internationales", "international music"),
        "AudioMonthlyPrograms" to listOf("emissions mensuelles", "emission mensuelle", "emissions", "emission",
            "telediffusion", "broadcasting", "monthly programs", "monthly program"),
        "DramaticBibleReadings" to listOf("lectures bibliques theatrales", "lecture biblique theatrale",
            "lectures theatrales", "dramatic bible readings", "dramatic bible reading"),
        "Dramas" to listOf("representations theatrales", "representation theatrale", "drames", "drame",
            "dramas", "drama", "pieces de theatre", "theatre"),
        Library.ORIGINAL_SONGS to listOf("musiques originales", "musique originale", "chansons originales",
            "chanson originale", "chants originaux", "chant original", "original songs", "original music",
            "originales", "originaux", "originals", "chansons"),
        "SJJChorus" to listOf("chantons joyeusement", "chants du royaume", "kingdom songs", "sing out joyfully",
            "cantiques", "cantique"),
        Library.ORIGINAL_SONGS to listOf("musiques", "musique", "music", "songs"),
    )

    private val NUMBER = Regex("\\b(?:cantique|cantiques|chant|numero|no|n|song)\\s*(\\d{1,3})\\b")

    private val ORDINALS = listOf(
        "premier livre des" to "1", "premier livre de" to "1", "premiere" to "1", "premier" to "1",
        "1er" to "1", "1re" to "1", "first" to "1",
        "deuxieme livre des" to "2", "deuxieme" to "2", "second" to "2", "seconde" to "2", "2e" to "2",
        "2eme" to "2", "troisieme" to "3", "3e" to "3", "3eme" to "3",
    )

    suspend fun resolve(raw: String, inCar: Boolean): Queue? {
        var q = Text.norm(raw)

        // 0) Rien de précis (« joue En Route ») : on reprend la dernière écoute.
        if (contentTokens(q).isEmpty() && SHUFFLE.none { Text.containsPhrase(q, it) }) {
            Prefs.lastQueueId?.let { id -> Library.resolveQueue(id, inCar)?.let { return it.copy(startIndex = Prefs.lastIndex.coerceIn(0, it.items.size - 1)) } }
        }

        // 0 bis) Juste « mets de la musique en aléatoire » : chansons originales.
        if (contentTokens(SHUFFLE.fold(q) { acc, ph -> Text.removePhrase(acc, ph) }).isEmpty()) {
            return Library.folderQueue(Prefs.language, Library.ORIGINAL_SONGS, inCar, shuffle = true)
        }

        // 1) Aléatoire ?
        val shuffle = SHUFFLE.any { Text.containsPhrase(q, it) }
        SHUFFLE.forEach { q = Text.removePhrase(q, it) }

        // 2) Langue (« en anglais », « in english ») — juste pour cette demande.
        var lang = Prefs.language
        detectLanguage(q)?.let { (code, phrase) -> lang = code; q = Text.removePhrase(q, phrase) }

        // 3) Numéro de cantique.
        NUMBER.find(q)?.let { match ->
            val n = match.groupValues[1].toInt()
            val key = when {
                ALIASES[0].second.any { Text.containsPhrase(q, it) } -> "SJJInstrumental"
                Text.containsPhrase(q, "reunion") || Text.containsPhrase(q, "reunions") -> "SJJMeetings"
                else -> "SJJChorus"
            }
            songNumber(lang, key, n, inCar)?.let { return it }
        }

        // 4) Bible.
        bible(lang, q)?.let { return it }

        // 5) Mots-clés connus.
        for ((key, phrases) in ALIASES) {
            if (phrases.any { Text.containsPhrase(q, it) }) {
                val queue = Library.folderQueue(lang, key, inCar, shuffle) ?: continue
                return queue
            }
        }

        // 6) Recherche approximative dans les noms de catégories et les titres.
        return fuzzy(lang, contentTokens(q), shuffle, inCar)
    }

    /** Résultats pour la recherche d'Android Auto (loupe). */
    suspend fun searchItems(raw: String): List<MediaItem> {
        val lang = Prefs.language
        val tokens = contentTokens(Text.norm(raw))
        if (tokens.isEmpty()) return emptyList()
        val cats = runCatching { Catalog.categoryIndex(lang) }.getOrDefault(emptyList())
            .map { it to score(tokens, it.name) }.filter { it.second >= 0.6 }
            .sortedByDescending { it.second }.take(5)
            .map { Library.folder("c|$lang|${it.first.key}", it.first.name, it.first.image) }
        val media = Catalog.loadedCategories(lang).flatMap { cat ->
            cat.media.map { Triple(cat, it, score(tokens, it.title)) }
        }.filter { it.third >= 0.6 }.sortedByDescending { it.third }.distinctBy { it.second.key }.take(30)
            .map { (cat, m, _) ->
                Library.playableBrowse("m|$lang|${cat.key}|${m.key}", m.title, cat.name, cat.name, m.image, !m.hasAudioFile)
            }
        return cats + media
    }

    /* ---------- détails ---------- */

    private fun contentTokens(q: String) = q.split(' ').filter { it.length >= 2 && it !in FILLER }

    private suspend fun detectLanguage(q: String): Pair<String, String>? {
        if (!(" $q ").contains(" en ") && !(" $q ").contains(" in ")) return null
        val langs = runCatching { Catalog.languages() }.getOrDefault(emptyList())
        val names = langs.flatMap { l -> listOf(Text.norm(l.name) to l.code, Text.norm(l.vernacular) to l.code) }
            .filter { it.first.length >= 4 }
            .sortedByDescending { it.first.length }
        for ((name, code) in names) {
            for (prep in listOf("en", "in")) {
                val phrase = "$prep $name"
                if (Text.containsPhrase(q, phrase)) return code to phrase
            }
        }
        return null
    }

    private suspend fun songNumber(lang: String, key: String, n: Int, inCar: Boolean): Queue? {
        val queue = Library.resolveQueue("all|$lang|$key|0", inCar) ?: return null
        val media = Catalog.media(lang, key)
        val keyRegex = Regex("_0*${n}_")
        val titleRegex = Regex("^(cantique |chant |song )?0*$n\\b")
        val idx = media.indexOfFirst { keyRegex.containsMatchIn(it.key) }
            .takeIf { it >= 0 } ?: media.indexOfFirst { titleRegex.containsMatchIn(Text.norm(it.title)) }
        if (idx < 0) return null
        return queue.copy(startIndex = idx, shuffle = false)
    }

    private suspend fun bible(lang: String, qIn: String): Queue? {
        var spaced = " $qIn "
        ORDINALS.forEach { (from, to) -> spaced = spaced.replace(" $from ", " $to ") }
        val q = Text.norm(spaced)
        val explicit = listOf("bible", "livre", "chapitre", "chapter", "book").any { Text.containsPhrase(q, it) }
        val book = Bible.voiceNames.firstOrNull { Text.containsPhrase(q, it.first) }
        if (book == null) {
            return if (Text.containsPhrase(q, "bible")) Library.bookQueue(lang, 1, 1) else null
        }
        // Sans « bible/livre/chapitre », on n'accepte que si la phrase se résume au nom du livre (+ numéro).
        val rest = contentTokens(Text.removePhrase(q, book.first)).filter { it.toIntOrNull() == null }
        if (!explicit && rest.isNotEmpty()) return null
        val chapter = Regex("\\b(?:chapitre|chapter|${Regex.escape(book.first)})\\s+(\\d{1,3})\\b")
            .find(q)?.groupValues?.get(1)?.toIntOrNull() ?: 1
        return Library.bookQueue(lang, book.second, chapter)
    }

    private suspend fun fuzzy(lang: String, tokens: List<String>, shuffle: Boolean, inCar: Boolean): Queue? {
        if (tokens.isEmpty()) return null
        val bestCat = runCatching { Catalog.categoryIndex(lang) }.getOrDefault(emptyList())
            .map { it to score(tokens, it.name) }
            .sortedWith(compareByDescending<Pair<JwCategoryRef, Double>> { it.second }.thenBy { it.first.name.length })
            .firstOrNull()
        val bestMedia = Catalog.loadedCategories(lang)
            .flatMap { cat -> cat.media.map { Triple(cat, it, score(tokens, it.title)) } }
            .maxByOrNull { it.third }

        val catScore = bestCat?.second ?: 0.0
        val mediaScore = bestMedia?.third ?: 0.0
        return when {
            catScore >= 1.0 -> Library.folderQueue(lang, bestCat!!.first.key, inCar, shuffle)
            mediaScore >= 0.75 -> {
                val (cat, m, _) = bestMedia!!
                Library.resolveQueue("m|$lang|${cat.key}|${m.key}", inCar)
            }
            catScore >= 0.6 -> Library.folderQueue(lang, bestCat!!.first.key, inCar, shuffle)
            else -> null
        }
    }

    /** Part des mots de la demande retrouvés dans le texte (préfixe de 4 lettres accepté). */
    private fun score(tokens: List<String>, text: String): Double {
        val words = Text.tokens(text)
        if (tokens.isEmpty() || words.isEmpty()) return 0.0
        val hit = tokens.count { t ->
            words.any { w -> w == t || (t.length >= 4 && w.startsWith(t)) || (w.length >= 4 && t.startsWith(w)) }
        }
        return hit.toDouble() / tokens.size
    }
}
