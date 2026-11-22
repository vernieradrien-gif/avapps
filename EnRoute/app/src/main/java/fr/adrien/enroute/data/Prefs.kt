package fr.adrien.enroute.data

import android.content.Context
import android.content.SharedPreferences
import java.util.Locale

/** Réglages persistants (langue, dernière file de lecture). */
object Prefs {
    private lateinit var sp: SharedPreferences

    fun init(context: Context) {
        if (!::sp.isInitialized) {
            sp = context.applicationContext.getSharedPreferences("enroute", Context.MODE_PRIVATE)
        }
    }

    /** Code langue jw.org : F = français, E = anglais, S = espagnol… */
    var language: String
        get() = sp.getString("lang", null) ?: defaultLanguage()
        set(value) = sp.edit().putString("lang", value).apply()

    var lastQueueId: String?
        get() = sp.getString("lastQueue", null)
        set(value) = sp.edit().putString("lastQueue", value).apply()

    var lastIndex: Int
        get() = sp.getInt("lastIndex", 0)
        set(value) = sp.edit().putInt("lastIndex", value).apply()

    private fun defaultLanguage(): String = when (Locale.getDefault().language) {
        "en" -> "E"
        "es" -> "S"
        "pt" -> "T"
        "de" -> "X"
        "it" -> "I"
        else -> "F"
    }
}
