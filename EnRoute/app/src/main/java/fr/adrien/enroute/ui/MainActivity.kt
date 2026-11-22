package fr.adrien.enroute.ui

import android.app.SearchManager
import android.content.ActivityNotFoundException
import android.content.ComponentName
import android.content.Intent
import android.os.Bundle
import android.provider.MediaStore
import android.speech.RecognizerIntent
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.session.LibraryResult
import androidx.media3.session.MediaBrowser
import androidx.media3.session.SessionToken
import androidx.media3.ui.PlayerView
import com.google.common.util.concurrent.ListenableFuture
import fr.adrien.enroute.Library
import fr.adrien.enroute.PlaybackService
import fr.adrien.enroute.data.Catalog
import fr.adrien.enroute.data.JwLanguage
import fr.adrien.enroute.data.Prefs
import kotlinx.coroutines.guava.await

class MainActivity : ComponentActivity() {

    private var browser by mutableStateOf<MediaBrowser?>(null)
    private var heard by mutableStateOf<String?>(null)
    private var browserFuture: ListenableFuture<MediaBrowser>? = null
    private var pendingQuery: String? = null

    private val speech = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        r.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()?.let { runCommand(it) }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Catalog.init(this)
        pendingQuery = queryFrom(intent)
        setContent {
            MaterialTheme(colorScheme = darkColorScheme()) {
                Box(Modifier.fillMaxSize().background(Color(0xFF0F1B2D)).safeDrawingPadding()) {
                    AppScreen(browser, heard, onCommand = ::runCommand, onMic = ::startMic)
                }
            }
        }
    }

    override fun onStart() {
        super.onStart()
        val token = SessionToken(this, ComponentName(this, PlaybackService::class.java))
        val f = MediaBrowser.Builder(this, token).buildAsync()
        browserFuture = f
        f.addListener({
            browser = runCatching { f.get() }.getOrNull()
            pendingQuery?.let { pendingQuery = null; runCommand(it) }
        }, ContextCompat.getMainExecutor(this))
    }

    override fun onStop() {
        browser = null
        browserFuture?.let { MediaBrowser.releaseFuture(it) }
        super.onStop()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        queryFrom(intent)?.let { q -> if (browser != null) runCommand(q) else pendingQuery = q }
    }

    private fun queryFrom(intent: Intent?): String? =
        if (intent?.action == MediaStore.INTENT_ACTION_MEDIA_PLAY_FROM_SEARCH)
            intent.getStringExtra(SearchManager.QUERY).orEmpty()
        else null

    /** Envoie une phrase au service : c'est lui qui l'interprète (même logique qu'en voiture). */
    fun runCommand(text: String) {
        heard = text
        val b = browser ?: run { pendingQuery = text; return }
        val item = MediaItem.Builder()
            .setRequestMetadata(MediaItem.RequestMetadata.Builder().setSearchQuery(text).build())
            .build()
        b.setMediaItem(item)
        b.prepare()
        b.play()
    }

    private fun startMic() {
        val i = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "fr-FR")
            .putExtra(RecognizerIntent.EXTRA_PROMPT, "Que veux-tu écouter ?")
        try {
            speech.launch(i)
        } catch (e: ActivityNotFoundException) {
            Toast.makeText(this, "Reconnaissance vocale indisponible", Toast.LENGTH_LONG).show()
        }
    }
}

@Composable
private fun AppScreen(
    browser: MediaBrowser?,
    heard: String?,
    onCommand: (String) -> Unit,
    onMic: () -> Unit,
) {
    var stack by remember { mutableStateOf(listOf(Library.ROOT to "En Route")) }
    var children by remember { mutableStateOf<List<MediaItem>>(emptyList()) }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var reload by remember { mutableIntStateOf(0) }
    var showLanguages by remember { mutableStateOf(false) }
    var typed by remember { mutableStateOf("") }
    var langLabel by remember { mutableStateOf(Prefs.language) }

    var nowTitle by remember { mutableStateOf<String?>(null) }
    var shuffle by remember { mutableStateOf(false) }

    val current = stack.last()

    LaunchedEffect(browser, current.first, reload) {
        val b = browser ?: return@LaunchedEffect
        loading = true
        error = null
        try {
            val r = b.getChildren(current.first, 0, Int.MAX_VALUE, null).await()
            children = r.value ?: emptyList()
            if (r.resultCode != LibraryResult.RESULT_SUCCESS) error = "Impossible de charger (réseau ?)"
        } catch (e: Exception) {
            error = "Erreur : ${e.message}"
        }
        loading = false
    }

    DisposableEffect(browser) {
        val b = browser
        val listener = object : Player.Listener {
            override fun onEvents(player: Player, events: Player.Events) {
                nowTitle = player.mediaMetadata.title?.toString()
                shuffle = player.shuffleModeEnabled
            }
        }
        b?.addListener(listener)
        nowTitle = b?.mediaMetadata?.title?.toString()
        onDispose { b?.removeListener(listener) }
    }

    BackHandler(enabled = stack.size > 1) { stack = stack.dropLast(1) }

    Column(Modifier.fillMaxSize().padding(12.dp)) {
        // En-tête
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (stack.size > 1) {
                IconButton(onClick = { stack = stack.dropLast(1) }) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Retour", tint = Color.White)
                }
            }
            Text(current.second, color = Color.White, style = MaterialTheme.typography.titleLarge,
                modifier = Modifier.weight(1f), maxLines = 1, overflow = TextOverflow.Ellipsis)
            TextButton(onClick = { showLanguages = true }) { Text("Langue : $langLabel") }
        }

        // Commande vocale / texte
        Row(verticalAlignment = Alignment.CenterVertically) {
            Button(onClick = onMic) { Text("🎤 Parler") }
            Spacer(Modifier.width(8.dp))
            OutlinedTextField(
                value = typed, onValueChange = { typed = it }, singleLine = true,
                placeholder = { Text("ex. chansons originales en aléatoire") },
                modifier = Modifier.weight(1f),
            )
            IconButton(onClick = { if (typed.isNotBlank()) onCommand(typed) }) {
                Icon(Icons.Filled.PlayArrow, contentDescription = "Lancer", tint = Color.White)
            }
        }
        heard?.let { Text("« $it »", color = Color(0xFFFFD166), modifier = Modifier.padding(vertical = 4.dp)) }

        // Lecteur (affiche la vidéo sur le téléphone, juste les contrôles pour l'audio)
        if (browser != null && nowTitle != null) {
            Text((if (shuffle) "🔀 " else "▶ ") + nowTitle, color = Color.White, fontWeight = FontWeight.Bold,
                maxLines = 2, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 6.dp))
            AndroidView(
                factory = { ctx -> PlayerView(ctx).apply { player = browser; setShowShuffleButton(true) } },
                update = { it.player = browser },
                modifier = Modifier.fillMaxWidth().height(210.dp).padding(vertical = 6.dp),
            )
        }

        HorizontalDivider()

        when {
            loading -> Box(Modifier.fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }
            error != null -> Column(Modifier.padding(16.dp)) {
                Text(error!!, color = Color(0xFFFF8A80))
                TextButton(onClick = { reload++ }) { Text("Réessayer") }
            }
            else -> LazyColumn(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                items(children, key = { it.mediaId }) { item ->
                    val md = item.mediaMetadata
                    val browsable = md.isBrowsable == true
                    Column(
                        Modifier.fillMaxWidth().clickable {
                            if (browsable) stack = stack + (item.mediaId to md.title.toString())
                            else browser?.run {
                                setMediaItem(MediaItem.Builder().setMediaId(item.mediaId).build())
                                prepare(); play()
                            }
                        }.padding(vertical = 10.dp, horizontal = 4.dp)
                    ) {
                        Text((if (browsable) "📁 " else "") + md.title, color = Color.White,
                            maxLines = 2, overflow = TextOverflow.Ellipsis)
                        md.subtitle?.let {
                            Text(it.toString(), color = Color(0xFF9FB3C8), style = MaterialTheme.typography.bodySmall,
                                maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }
        }
    }

    if (showLanguages) {
        LanguageDialog(
            onDismiss = { showLanguages = false },
            onPick = { lang ->
                Prefs.language = lang.code
                langLabel = lang.code
                showLanguages = false
                stack = listOf(Library.ROOT to "En Route")
                reload++
            },
        )
    }
}

@Composable
private fun LanguageDialog(onDismiss: () -> Unit, onPick: (JwLanguage) -> Unit) {
    var all by remember { mutableStateOf<List<JwLanguage>>(emptyList()) }
    var filter by remember { mutableStateOf("") }
    LaunchedEffect(Unit) { all = runCatching { Catalog.languages() }.getOrDefault(emptyList()) }
    val shown = all.filter {
        filter.isBlank() || it.name.contains(filter, true) || it.vernacular.contains(filter, true)
    }
    AlertDialog(
        onDismissRequest = onDismiss,
        confirmButton = { TextButton(onClick = onDismiss) { Text("Fermer") } },
        title = { Text("Langue des contenus") },
        text = {
            Column {
                OutlinedTextField(value = filter, onValueChange = { filter = it }, singleLine = true,
                    placeholder = { Text("Rechercher…") })
                if (all.isEmpty()) CircularProgressIndicator(Modifier.padding(16.dp))
                LazyColumn(Modifier.height(360.dp)) {
                    items(shown, key = { it.code }) { l ->
                        Text("${l.name} — ${l.vernacular}",
                            Modifier.fillMaxWidth().clickable { onPick(l) }.padding(vertical = 10.dp))
                    }
                }
            }
        },
    )
}
