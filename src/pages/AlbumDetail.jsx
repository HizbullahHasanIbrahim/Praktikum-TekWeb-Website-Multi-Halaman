import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  Check,
  Link2,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  formatDurationMs,
  getAlbumDetail,
  getHiResArtwork,
} from '../api/itunes'
import { useAudio } from '../hooks/useAudio'
import { useToast } from '../hooks/useToast'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import VinylStage from '../components/VinylStage'
import SeekBar from '../components/SeekBar'
import LyricsPanel from '../components/LyricsPanel'
import EqualizerBars from '../components/EqualizerBars'
import MaskedHeading from '../components/MaskedHeading'
import Magnetic from '../components/Magnetic'
import RollingText from '../components/RollingText'

export default function AlbumDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    audioError,
    hasPrev,
    hasNext,
    playTrack,
    playPrev,
    playNext,
    seek,
    skipBy,
    setVolume,
    toggleMute,
  } = useAudio()

  const [fetchState, setFetchState] = useState({ id: null, data: null })
  const [selectedTrackState, setSelectedTrackState] = useState({
    id: null,
    trackId: null,
  })
  const [hoveredTrackId, setHoveredTrackId] = useState(null)
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)

  const loading = fetchState.id !== id
  const data = loading ? null : fetchState.data
  const selectedTrackId =
    selectedTrackState.id === id ? selectedTrackState.trackId : null

  useDocumentTitle(
    loading
      ? 'Memuat Album | Hizhi Music'
      : data
        ? `${data.album.collectionName} — ${data.album.artistName} | Hizhi Music`
        : 'Album Tidak Ditemukan | Hizhi Music'
  )

  useEffect(() => {
    const controller = new AbortController()

    getAlbumDetail(id, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return
        setFetchState({ id, data: res })
        const firstPlayable =
          res?.tracks?.find((t) => t.previewUrl) || res?.tracks?.[0]
        setSelectedTrackState({
          id,
          trackId: firstPlayable ? firstPlayable.trackId : null,
        })
      })
      .catch((err) => {
        if (err?.name === 'AbortError' || controller.signal.aborted) return
        setFetchState({ id, data: null })
      })

    return () => {
      controller.abort()
    }
  }, [id])

  useEffect(() => {
    return () => clearTimeout(copyTimerRef.current)
  }, [])

  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1)
    } else {
      navigate('/catalog')
    }
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      showToast('Tautan album disalin')
      clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      showToast('Gagal menyalin tautan')
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 pt-8">
        <div className="h-5 w-24 rounded bg-recessed" />
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="aspect-square rounded-xl bg-recessed lg:col-span-5" />
          <div className="space-y-4 lg:col-span-7">
            <div className="h-10 w-3/4 rounded bg-recessed" />
            <div className="h-44 rounded-2xl bg-recessed" />
          </div>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">
          Album tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          ID album tidak terdaftar atau tidak tersedia di katalog.
        </p>
        <button
          type="button"
          onClick={() => navigate('/catalog')}
          data-cursor="Lihat"
          className="mt-6 h-11 rounded-full bg-ink px-6 text-sm font-medium text-canvas transition-colors hover:bg-accent hover:text-accent-ink"
        >
          Kembali ke katalog
        </button>
      </div>
    )
  }

  const { album, tracks } = data
  const artwork = getHiResArtwork(album.artworkUrl100, 1000)
  const isThisAlbumCurrent = currentTrack?.collectionId === album.collectionId
  const isAlbumPlaying = isThisAlbumCurrent && isPlaying

  const activeTrack =
    (isThisAlbumCurrent &&
      tracks.find((t) => t.trackId === currentTrack.trackId)) ||
    tracks.find((t) => t.trackId === selectedTrackId) ||
    tracks[0] ||
    null

  const isActiveTrackCurrent = Boolean(
    activeTrack && currentTrack?.trackId === activeTrack.trackId
  )
  const activeTime = isActiveTrackCurrent ? currentTime : 0
  const activeDuration = isActiveTrackCurrent && duration > 0 ? duration : 30

  const releaseDate = album.releaseDate
    ? new Date(album.releaseDate).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—'

  const handleSelectAndPlay = (track) => {
    setSelectedTrackState({ id, trackId: track.trackId })
    if (track.previewUrl) {
      playTrack(track, tracks)
    }
  }

  const handleSeek = (seconds) => {
    if (!activeTrack?.previewUrl) return
    if (!isActiveTrackCurrent) {
      playTrack(activeTrack, tracks, seconds)
      return
    }
    seek(seconds)
  }

  return (
    <article className="mx-auto max-w-6xl px-6 pt-6 sm:pt-8">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleBack}
          data-cursor="Lihat"
          className="inline-flex h-10 items-center gap-2 rounded-full px-2 text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          Kembali
        </button>

        <Magnetic strength={0.18} maxOffset={5}>
          <button
            type="button"
            onClick={handleCopyLink}
            data-cursor={copied ? 'Disalin' : 'Salin'}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-raised px-4 text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-accent" strokeWidth={1.8} />
            ) : (
              <Link2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            )}
            <span>{copied ? 'Tersalin' : 'Salin tautan'}</span>
          </button>
        </Magnetic>
      </div>

      <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:items-start">
        {/* Kolom Kiri: Panggung Turntable 3D Frameless + Metadata Editorial */}
        <div className="lg:sticky lg:top-28 lg:col-span-5">
          <VinylStage
            artwork={artwork}
            title={album.collectionName}
            isSpinning={isAlbumPlaying}
            showTonearm
          />

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
            <div>
              <dt className="text-xs text-ink-muted">Genre</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {album.primaryGenreName || 'Musik'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Tanggal rilis</dt>
              <dd className="mt-0.5 font-medium text-ink">{releaseDate}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Jumlah lagu</dt>
              <dd className="mt-0.5 font-mono tabular-nums text-ink">
                {tracks.length} lagu
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Kode arsip</dt>
              <dd className="mt-0.5 font-mono tabular-nums text-ink">
                HM-{album.collectionId}
              </dd>
            </div>
          </dl>
        </div>

        {/* Kolom Kanan: Info Album, Konsol Pratinjau, Tracklist Glide & Lirik */}
        <div className="space-y-8 lg:col-span-7">
          <div>
            <Link
              to={`/catalog?q=${encodeURIComponent(album.artistName)}`}
              data-cursor="Lihat"
              className="inline-block text-sm font-medium text-accent hover:underline"
            >
              {album.artistName}
            </Link>
            <MaskedHeading
              as="h1"
              text={album.collectionName}
              className="mt-1.5 font-display text-3xl font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-5xl"
            />
            {album.copyright && (
              <p className="mt-2.5 text-xs text-ink-muted">{album.copyright}</p>
            )}
          </div>

          {/* Konsol Kontrol Pratinjau + Manipulasi Detik */}
          {activeTrack && (
            <div className="rounded-2xl bg-recessed/55 p-5 sm:p-6">
              <div className="mb-3 flex items-baseline justify-between gap-4">
                <p className="truncate font-display text-sm font-medium text-ink">
                  {activeTrack.trackName}
                </p>
                <span className="shrink-0 font-mono text-xs text-ink-muted">
                  Pratinjau 30d
                </span>
              </div>

              <SeekBar
                currentTime={activeTime}
                duration={activeDuration}
                onSeek={handleSeek}
                disabled={!activeTrack.previewUrl}
              />

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={playPrev}
                    disabled={!isThisAlbumCurrent || (!hasPrev && currentTime <= 3)}
                    aria-label="Lagu sebelumnya"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-canvas text-ink-secondary transition-colors hover:text-ink disabled:opacity-35"
                  >
                    <SkipBack className="h-4 w-4" strokeWidth={1.6} />
                  </button>

                  <button
                    type="button"
                    disabled={!activeTrack.previewUrl}
                    onClick={() =>
                      isActiveTrackCurrent
                        ? skipBy(-5)
                        : handleSelectAndPlay(activeTrack)
                    }
                    aria-label="Mundur 5 detik"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-canvas text-ink-secondary transition-colors hover:text-ink disabled:opacity-35"
                  >
                    <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
                  </button>

                  <Magnetic strength={0.22} maxOffset={5}>
                    <button
                      type="button"
                      disabled={!activeTrack.previewUrl}
                      onClick={() => handleSelectAndPlay(activeTrack)}
                      data-cursor={
                        isActiveTrackCurrent && isPlaying ? 'Jeda' : 'Putar'
                      }
                      className="group/roll inline-flex h-11 items-center gap-2.5 rounded-full bg-ink px-6 text-sm font-medium text-canvas transition-[transform,background-color,color] duration-150 hover:bg-accent hover:text-accent-ink active:scale-[0.98] disabled:opacity-40"
                    >
                      {isActiveTrackCurrent && isBuffering ? (
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                      ) : isActiveTrackCurrent && isPlaying ? (
                        <Pause className="h-4 w-4" strokeWidth={1.75} />
                      ) : (
                        <Play className="h-4 w-4" strokeWidth={1.75} />
                      )}
                      <RollingText>
                        {isActiveTrackCurrent && isPlaying ? 'Jeda' : 'Putar'}
                      </RollingText>
                    </button>
                  </Magnetic>

                  <button
                    type="button"
                    disabled={!activeTrack.previewUrl}
                    onClick={() =>
                      isActiveTrackCurrent
                        ? skipBy(5)
                        : handleSelectAndPlay(activeTrack)
                    }
                    aria-label="Maju 5 detik"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-canvas text-ink-secondary transition-colors hover:text-ink disabled:opacity-35"
                  >
                    <RotateCw className="h-4 w-4" strokeWidth={1.6} />
                  </button>

                  <button
                    type="button"
                    onClick={playNext}
                    disabled={!isThisAlbumCurrent || !hasNext}
                    aria-label="Lagu berikutnya"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-canvas text-ink-secondary transition-colors hover:text-ink disabled:opacity-35"
                  >
                    <SkipForward className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={
                      isMuted || volume === 0 ? 'Nyalakan suara' : 'Bisukan suara'
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary hover:bg-canvas hover:text-ink"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" strokeWidth={1.5} />
                    ) : (
                      <Volume2 className="h-4 w-4" strokeWidth={1.5} />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    aria-label="Atur volume suara"
                    className="w-24 accent-accent"
                  />
                </div>
              </div>

              <div className="mt-4 hidden flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3 text-[11px] text-ink-muted sm:flex">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink">
                    Space
                  </kbd>
                  Putar/Jeda
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink">
                    ←
                  </kbd>
                  <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink">
                    →
                  </kbd>
                  ±5 detik
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink">
                    M
                  </kbd>
                  Bisukan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink">
                    Shift+N/P
                  </kbd>
                  Lagu lain
                </span>
              </div>

              {isThisAlbumCurrent && audioError && (
                <p role="alert" className="mt-4 text-xs text-ink-secondary">
                  {audioError}
                </p>
              )}
            </div>
          )}

          {/* Daftar Lagu Album (Frameless + Interactive Glide + Live Row Progress) */}
          <section className="border-t border-line pt-6">
            <div className="flex items-center justify-between pb-3">
              <h2 className="font-display text-lg font-medium text-ink">
                Daftar lagu
              </h2>
              <span className="font-mono text-xs text-ink-muted">Durasi asli</span>
            </div>

            <ul
              onMouseLeave={() => setHoveredTrackId(null)}
              className="divide-y divide-line"
            >
              {tracks.map((track, idx) => {
                const isRowActive = activeTrack?.trackId === track.trackId
                const isRowCurrent = currentTrack?.trackId === track.trackId
                const isRowPlaying = isRowCurrent && isPlaying
                const hasPreview = Boolean(track.previewUrl)
                const isRowHovered = hoveredTrackId === track.trackId
                const rowProgress =
                  isRowCurrent && duration > 0
                    ? Math.min(1, Math.max(0, currentTime / duration))
                    : 0

                return (
                  <li key={track.trackId} className="relative">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.99 }}
                      onMouseEnter={() => setHoveredTrackId(track.trackId)}
                      onFocus={() => setHoveredTrackId(track.trackId)}
                      onClick={() => handleSelectAndPlay(track)}
                      data-cursor={
                        hasPreview
                          ? isRowPlaying
                            ? 'Jeda'
                            : 'Putar'
                          : undefined
                      }
                      aria-label={
                        hasPreview
                          ? `${isRowPlaying ? 'Jeda' : 'Putar'} ${track.trackName}`
                          : `Lihat lirik ${track.trackName}, pratinjau tidak tersedia`
                      }
                      className={`group relative flex min-h-11 w-full items-center gap-4 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-colors duration-150 ${
                        isRowActive
                          ? 'bg-recessed/70 text-accent'
                          : hasPreview
                            ? 'text-ink'
                            : 'text-ink-muted'
                      }`}
                    >
                      {isRowHovered && !isRowActive && (
                        <motion.span
                          layoutId="track-hover-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 450,
                            damping: 35,
                          }}
                          className="pointer-events-none absolute inset-0 rounded-xl bg-recessed/55"
                        />
                      )}

                      <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center font-mono text-xs tabular-nums">
                        {isRowActive && hasPreview ? (
                          <EqualizerBars isPlaying={isRowPlaying} />
                        ) : hasPreview ? (
                          <>
                            <span className="text-ink-muted transition-opacity duration-150 group-hover:opacity-0">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <Play
                              className="absolute h-3.5 w-3.5 scale-75 opacity-0 transition-[opacity,transform] duration-150 group-hover:scale-100 group-hover:opacity-100"
                              strokeWidth={1.75}
                            />
                          </>
                        ) : (
                          <span className="text-ink-muted">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        )}
                      </span>

                      <span className="relative z-10 min-w-0 flex-1 truncate text-sm font-medium">
                        {track.trackName}
                      </span>

                      {hasPreview ? (
                        <span
                          className={`relative z-10 hidden shrink-0 font-mono text-[11px] transition-opacity duration-150 sm:inline ${
                            isRowCurrent
                              ? 'text-accent opacity-100'
                              : 'text-ink-muted opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          {isRowPlaying
                            ? 'Sedang diputar'
                            : isRowCurrent
                              ? 'Dijeda'
                              : 'Putar'}
                        </span>
                      ) : (
                        <span className="relative z-10 shrink-0 rounded-full border border-line px-2 py-0.5 text-[11px] text-ink-muted">
                          Tanpa pratinjau
                        </span>
                      )}

                      <span className="relative z-10 shrink-0 font-mono text-xs tabular-nums text-ink-muted">
                        {formatDurationMs(track.trackTimeMillis)}
                      </span>

                      {isRowCurrent && hasPreview && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-3 bottom-0 h-[2px] overflow-hidden rounded-full bg-line"
                        >
                          <span
                            className="block h-full w-full origin-left bg-accent transition-transform duration-100 ease-linear"
                            style={{ transform: `scaleX(${rowProgress})` }}
                          />
                        </span>
                      )}
                    </motion.button>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* Lirik Penuh Lagu Terpilih */}
          <LyricsPanel track={activeTrack} />
        </div>
      </div>
    </article>
  )
}
