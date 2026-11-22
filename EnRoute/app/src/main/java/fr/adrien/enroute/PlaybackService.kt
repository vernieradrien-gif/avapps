package fr.adrien.enroute

import android.app.PendingIntent
import android.app.UiModeManager
import android.content.Intent
import android.content.res.Configuration
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.LibraryResult
import androidx.media3.session.MediaLibraryService
import androidx.media3.session.MediaLibraryService.LibraryParams
import androidx.media3.session.MediaLibraryService.MediaLibrarySession
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSession.ControllerInfo
import androidx.media3.session.MediaSession.MediaItemsWithStartPosition
import com.google.common.collect.ImmutableList
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture
import fr.adrien.enroute.data.Catalog
import fr.adrien.enroute.data.Prefs
import fr.adrien.enroute.ui.MainActivity
import fr.adrien.enroute.voice.VoiceResolver
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.cancel
import kotlinx.coroutines.guava.future
import kotlinx.coroutines.launch
import java.util.concurrent.ConcurrentHashMap

/**
 * Cœur de l'appli : lecteur + bibliothèque exposée à Android Auto, à l'Assistant et à l'appli.
 */
class PlaybackService : MediaLibraryService() {

    private val scope = MainScope()
    private lateinit var player: ExoPlayer
    private lateinit var session: MediaLibrarySession
    private val carControllers = ConcurrentHashMap.newKeySet<String>()
    private val searchCache = ConcurrentHashMap<String, List<MediaItem>>()

    override fun onCreate() {
        super.onCreate()
        Catalog.init(this)

        player = ExoPlayer.Builder(this)
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(C.USAGE_MEDIA)
                    .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
                    .build(),
                /* handleAudioFocus = */ true,
            )
            .setHandleAudioBecomingNoisy(true)
            .setWakeMode(C.WAKE_MODE_NETWORK)
            .build()

        player.addListener(object : Player.Listener {
            override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) {
                Prefs.lastIndex = player.currentMediaItemIndex
            }
        })

        val openApp = PendingIntent.getActivity(
            this, 0, Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        session = MediaLibrarySession.Builder(this, player, Callback())
            .setSessionActivity(openApp)
            .build()

        scope.launch { runCatching { Catalog.warmUp(Prefs.language) } }
    }

    override fun onGetSession(controllerInfo: ControllerInfo): MediaLibrarySession = session

    override fun onTaskRemoved(rootIntent: Intent?) {
        if (!player.playWhenReady || player.mediaItemCount == 0) stopSelf()
    }

    override fun onDestroy() {
        session.release()
        player.release()
        scope.cancel()
        super.onDestroy()
    }

    /* ---------- Voiture : audio seulement ---------- */

    private fun isCar(c: ControllerInfo) = c.packageName in CAR_PACKAGES

    private fun inCar(): Boolean {
        val ui = getSystemService(UI_MODE_SERVICE) as UiModeManager
        return carControllers.isNotEmpty() || ui.currentModeType == Configuration.UI_MODE_TYPE_CAR
    }

    /** En voiture, on coupe la piste vidéo : seul le son est décodé. */
    private fun applyCarMode() {
        val disableVideo = inCar()
        player.trackSelectionParameters = player.trackSelectionParameters.buildUpon()
            .setTrackTypeDisabled(C.TRACK_TYPE_VIDEO, disableVideo)
            .build()
    }

    /* ---------- Callback de session ---------- */

    private inner class Callback : MediaLibrarySession.Callback {

        override fun onConnect(session: MediaSession, controller: ControllerInfo): MediaSession.ConnectionResult {
            if (isCar(controller)) {
                carControllers += "${controller.packageName}:${controller.uid}"
                applyCarMode()
            }
            return super.onConnect(session, controller)
        }

        override fun onDisconnected(session: MediaSession, controller: ControllerInfo) {
            if (isCar(controller)) {
                carControllers -= "${controller.packageName}:${controller.uid}"
                applyCarMode()
            }
        }

        override fun onGetLibraryRoot(
            session: MediaLibrarySession, browser: ControllerInfo, params: LibraryParams?,
        ): ListenableFuture<LibraryResult<MediaItem>> =
            Futures.immediateFuture(LibraryResult.ofItem(Library.rootItem(), params))

        override fun onGetChildren(
            session: MediaLibrarySession, browser: ControllerInfo, parentId: String,
            page: Int, pageSize: Int, params: LibraryParams?,
        ): ListenableFuture<LibraryResult<ImmutableList<MediaItem>>> = scope.future {
            try {
                LibraryResult.ofItemList(Library.children(parentId).page(page, pageSize), params)
            } catch (e: Exception) {
                LibraryResult.ofError(LibraryResult.RESULT_ERROR_IO)
            }
        }

        override fun onGetItem(
            session: MediaLibrarySession, browser: ControllerInfo, mediaId: String,
        ): ListenableFuture<LibraryResult<MediaItem>> = scope.future {
            val item = runCatching { Library.resolveSingle(mediaId, inCar()) }.getOrNull()
            if (item != null) LibraryResult.ofItem(item, null)
            else LibraryResult.ofError(LibraryResult.RESULT_ERROR_BAD_VALUE)
        }

        override fun onSearch(
            session: MediaLibrarySession, browser: ControllerInfo, query: String, params: LibraryParams?,
        ): ListenableFuture<LibraryResult<Void>> {
            scope.launch {
                val results = runCatching { VoiceResolver.searchItems(query) }.getOrDefault(emptyList())
                searchCache[query] = results
                session.notifySearchResultChanged(browser, query, results.size, params)
            }
            return Futures.immediateFuture(LibraryResult.ofVoid())
        }

        override fun onGetSearchResult(
            session: MediaLibrarySession, browser: ControllerInfo, query: String,
            page: Int, pageSize: Int, params: LibraryParams?,
        ): ListenableFuture<LibraryResult<ImmutableList<MediaItem>>> = scope.future {
            val results = searchCache[query] ?: runCatching { VoiceResolver.searchItems(query) }.getOrDefault(emptyList())
            LibraryResult.ofItemList(results.page(page, pageSize), params)
        }

        /**
         * Appelé quand on tape un élément (Android Auto / appli) ou quand l'Assistant
         * envoie une demande vocale (« Ok Google, mets … sur En Route »).
         */
        override fun onSetMediaItems(
            mediaSession: MediaSession, controller: ControllerInfo, mediaItems: MutableList<MediaItem>,
            startIndex: Int, startPositionMs: Long,
        ): ListenableFuture<MediaItemsWithStartPosition> = scope.future {
            applyCarMode()
            val car = inCar()
            val first = mediaItems.firstOrNull()
            val query = first?.requestMetadata?.searchQuery

            val queue: Queue? = when {
                query != null -> VoiceResolver.resolve(query, car)
                mediaItems.size == 1 && first != null && first.mediaId.isNotEmpty() ->
                    Library.resolveQueue(first.mediaId, car)
                else -> null
            }

            if (queue == null) {
                if (query != null) throw IllegalArgumentException("Rien trouvé pour « $query »")
                val items = mediaItems.mapNotNull { Library.resolveSingle(it.mediaId, car) }
                return@future MediaItemsWithStartPosition(items, startIndex, startPositionMs)
            }

            player.shuffleModeEnabled = queue.shuffle
            Prefs.lastQueueId = queue.sourceId
            Prefs.lastIndex = queue.startIndex
            val position = if (query == null && mediaItems.size > 1) startPositionMs else C.TIME_UNSET
            MediaItemsWithStartPosition(queue.items, queue.startIndex, position)
        }

        override fun onAddMediaItems(
            mediaSession: MediaSession, controller: ControllerInfo, mediaItems: MutableList<MediaItem>,
        ): ListenableFuture<MutableList<MediaItem>> = scope.future {
            val car = inCar()
            mediaItems.flatMap { mi ->
                val q = mi.requestMetadata.searchQuery
                if (q != null) VoiceResolver.resolve(q, car)?.items.orEmpty()
                else listOfNotNull(Library.resolveSingle(mi.mediaId, car))
            }.toMutableList()
        }

        /** Reprise de la lecture (bouton lecture d'Android Auto au démarrage, casque Bluetooth…). */
        override fun onPlaybackResumption(
            mediaSession: MediaSession, controller: ControllerInfo,
        ): ListenableFuture<MediaItemsWithStartPosition> = scope.future {
            applyCarMode()
            val id = Prefs.lastQueueId ?: "all|${Prefs.language}|${Library.ORIGINAL_SONGS}|1"
            val queue = Library.resolveQueue(id, inCar())
                ?: throw IllegalStateException("Rien à reprendre")
            player.shuffleModeEnabled = queue.shuffle
            MediaItemsWithStartPosition(
                queue.items, Prefs.lastIndex.coerceIn(0, queue.items.size - 1), C.TIME_UNSET,
            )
        }
    }

    companion object {
        /** Android Auto (projection) et lecteurs média des voitures Android Automotive. */
        private val CAR_PACKAGES = setOf(
            "com.google.android.projection.gearhead",
            "com.android.car.media",
            "com.android.car.carlauncher",
            "com.google.android.carassistant",
        )
    }
}

private fun <T> List<T>.page(page: Int, pageSize: Int): List<T> {
    if (pageSize <= 0 || pageSize == Int.MAX_VALUE) return this
    val from = page.toLong() * pageSize
    if (from >= size) return emptyList()
    return subList(from.toInt(), minOf(size.toLong(), from + pageSize).toInt())
}
