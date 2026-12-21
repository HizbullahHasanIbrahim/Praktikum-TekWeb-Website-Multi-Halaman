import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  Loader2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useAudio } from '../hooks/useAudio'
import { getHiResArtwork } from '../api/itunes'
import ArtworkImage from './ArtworkImage'
import SeekBar from './SeekBar'
import Magnetic from './Magnetic'

export default function MiniPlayer() {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    hasPrev,
    hasNext,
    togglePlay,
    playPrev,
    playNext,
    seek,
    setVolume,
    toggleMute,
    stopTrack,
  } = useAudio()

  return (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {currentTrack
          ? `${currentTrack.trackName} oleh ${currentTrack.artistName}, ${
              isPlaying ? 'sedang diputar' : 'dijeda'
            }`
          : ''}
      </div>

      <AnimatePresence>
        {currentTrack && (
          <motion.aside
            initial={{ y: 80, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            aria-label="Pemutar audio aktif"
            className="elevated-dock fixed bottom-4 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 rounded-3xl border border-line bg-raised/90 px-4 py-3 backdrop-blur-xl"
          >
            <div className="flex items-center gap-3">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentTrack.trackId}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="shrink-0"
                >
                  <Link
                    to={`/catalog/${currentTrack.collectionId}`}
                    data-cursor="Buka"
                    aria-label={`Buka album ${currentTrack.collectionName || currentTrack.trackName}`}
                    className="relative block h-11 w-11 overflow-hidden rounded-full border border-line bg-recessed vinyl-spinning"
                    style={{ animationPlayState: isPlaying ? 'running' : 'paused' }}
                  >
                    <ArtworkImage
                      src={getHiResArtwork(currentTrack.artworkUrl100, 200)}
                      alt={currentTrack.trackName}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-raised" />
                  </Link>
                </motion.div>
              </AnimatePresence>

              <div className="min-w-0 flex-1 overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentTrack.trackId}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      to={`/catalog/${currentTrack.collectionId}`}
                      className="block truncate font-display text-sm font-medium text-ink hover:text-accent"
                    >
                      {currentTrack.trackName}
                    </Link>
                    <p className="truncate text-xs text-ink-secondary">
                      {currentTrack.artistName}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={playPrev}
                  disabled={!hasPrev && currentTime <= 3}
                  aria-label="Lagu sebelumnya"
                  className="hidden h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-recessed hover:text-ink disabled:opacity-35 sm:flex"
                >
                  <SkipBack className="h-4 w-4" strokeWidth={1.5} />
                </button>

                <Magnetic strength={0.25} maxOffset={5}>
                  <button
                    type="button"
                    onClick={togglePlay}
                    data-cursor={isPlaying ? 'Jeda' : 'Putar'}
                    aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-canvas transition-transform duration-150 active:scale-95"
                  >
                    {isBuffering ? (
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                    ) : isPlaying ? (
                      <Pause className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Play className="h-4 w-4 translate-x-0.5" strokeWidth={1.75} />
                    )}
                  </button>
                </Magnetic>

                <button
                  type="button"
                  onClick={playNext}
                  disabled={!hasNext}
                  aria-label="Lagu berikutnya"
                  className="hidden h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-recessed hover:text-ink disabled:opacity-35 sm:flex"
                >
                  <SkipForward className="h-4 w-4" strokeWidth={1.5} />
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={
                      isMuted || volume === 0 ? 'Nyalakan suara' : 'Bisukan suara'
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-recessed hover:text-ink"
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
                    className="hidden w-16 accent-accent md:block"
                  />
                </div>

                <button
                  type="button"
                  onClick={stopTrack}
                  aria-label="Tutup pemutar"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-recessed hover:text-ink"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div className="mt-2">
              <SeekBar
                currentTime={currentTime}
                duration={duration}
                onSeek={seek}
                compact
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
