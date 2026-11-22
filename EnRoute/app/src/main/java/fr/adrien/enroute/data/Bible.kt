package fr.adrien.enroute.data

object Bible {
    val FR = listOf(
        "Genèse", "Exode", "Lévitique", "Nombres", "Deutéronome", "Josué", "Juges", "Ruth",
        "1 Samuel", "2 Samuel", "1 Rois", "2 Rois", "1 Chroniques", "2 Chroniques", "Esdras",
        "Néhémie", "Esther", "Job", "Psaumes", "Proverbes", "Ecclésiaste", "Chant de Salomon",
        "Isaïe", "Jérémie", "Lamentations", "Ézéchiel", "Daniel", "Osée", "Joël", "Amos",
        "Abdias", "Jonas", "Michée", "Nahum", "Habacuc", "Sophonie", "Aggée", "Zacharie",
        "Malachie", "Matthieu", "Marc", "Luc", "Jean", "Actes", "Romains", "1 Corinthiens",
        "2 Corinthiens", "Galates", "Éphésiens", "Philippiens", "Colossiens",
        "1 Thessaloniciens", "2 Thessaloniciens", "1 Timothée", "2 Timothée", "Tite",
        "Philémon", "Hébreux", "Jacques", "1 Pierre", "2 Pierre", "1 Jean", "2 Jean", "3 Jean",
        "Jude", "Révélation",
    )

    private val EN = listOf(
        "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
        "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra",
        "Nehemiah", "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon",
        "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
        "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah",
        "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians",
        "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians",
        "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus",
        "Philemon", "Hebrews", "James", "1 Peter", "2 Peter", "1 John", "2 John", "3 John",
        "Jude", "Revelation",
    )

    private val EXTRA = mapOf(
        "psaume" to 19, "psalm" to 19, "proverbe" to 20, "apocalypse" to 66,
        "cantique des cantiques" to 22, "ecclesiaste" to 21, "qohelet" to 21,
    )

    fun name(book: Int): String = FR.getOrElse(book - 1) { "Livre $book" }

    /** (nom normalisé -> numéro du livre), les noms les plus longs d'abord. */
    val voiceNames: List<Pair<String, Int>> by lazy {
        val all = mutableListOf<Pair<String, Int>>()
        FR.forEachIndexed { i, n -> all += Text.norm(n) to i + 1 }
        EN.forEachIndexed { i, n -> all += Text.norm(n) to i + 1 }
        EXTRA.forEach { (n, b) -> all += Text.norm(n) to b }
        all.distinct().sortedByDescending { it.first.length }
    }
}
