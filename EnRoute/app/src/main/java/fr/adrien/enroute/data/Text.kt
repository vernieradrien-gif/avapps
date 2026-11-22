package fr.adrien.enroute.data

import java.text.Normalizer
import java.util.Locale

object Text {
    private val MARKS = Regex("\\p{Mn}+")
    private val NON_ALNUM = Regex("[^a-z0-9]+")

    /** minuscules, sans accents ni ponctuation : « Chantons joyeusement ! » -> "chantons joyeusement" */
    fun norm(s: String): String {
        val lower = s.lowercase(Locale.ROOT).replace("œ", "oe").replace("æ", "ae")
        val noAccents = Normalizer.normalize(lower, Normalizer.Form.NFD).replace(MARKS, "")
        return noAccents.replace(NON_ALNUM, " ").trim()
    }

    fun tokens(s: String): List<String> = norm(s).split(' ').filter { it.isNotBlank() }

    /** Vrai si la phrase normalisée contient `phrase` en mots entiers. */
    fun containsPhrase(normalized: String, phrase: String): Boolean =
        " $normalized ".contains(" $phrase ")

    fun removePhrase(normalized: String, phrase: String): String =
        " $normalized ".replace(" $phrase ", " ").trim().replace(Regex(" +"), " ")

    fun duration(seconds: Double): String? {
        if (seconds <= 0) return null
        val s = seconds.toLong()
        return if (s >= 3600) String.format(Locale.ROOT, "%d h %02d", s / 3600, (s % 3600) / 60)
        else String.format(Locale.ROOT, "%d:%02d", s / 60, s % 60)
    }
}
