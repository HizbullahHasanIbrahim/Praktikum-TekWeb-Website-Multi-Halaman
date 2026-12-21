import { Link } from 'react-router-dom'
import { Loader2, Pause, Play } from 'lucide-react'
import { getHiResArtwork } from '../api/itunes'
import { useAudio } from '../hooks/useAudio'
import ArtworkImage from './ArtworkImage'
import EqualizerBars from './EqualizerBars'
import Magnetic from './Magnetic'

export default function AlbumCard({ album }) {
  const { currentTrack, isPlaying, loadingAlbumId, playAlbum } = useAudio()
  const artwork = getHiResArtwork(album.artworkUrl100, 600)
  const releaseYear = album.releaseDate
    ? new Date(album.releaseDate).getFullYear()
    : '—'

  const isCurrentAlbum = currentTrack?.collectionId === album.collectionId
  const isAlbumPlaying = isCurrentAlbum && isPlaying
  const isLoadingThis = loadingAlbumId === album.collectionId

  return (
    <article className="group relative isolate flex flex-col hover:z-20 focus-within:z-20">
      <div className="relative mb-3.5 pr-9 sm:pr-11">
        {/* Lapisan 1: Slide-out horizontal wrapper */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute right-3 top-1/2 w-[78%] -translate-y-1/2 transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            isAlbumPlaying
              ? 'translate-x-5 sm:translate-x-8 group-hover:translate-x-6 sm:group-hover:translate-x-9'
              : 'translate-x-0 group-hover:translate-x-5 group-focus-within:translate-x-5 sm:group-hover:translate-x-8 sm:group-focus-within:translate-x-8 [@media(hover:none)]:translate-x-0'
          }`}
        >
          {/* Lapisan 2: Hover-peek rotation wrapper (terpisah dari spin aktif) */}
          <div
            className={`transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              isAlbumPlaying
                ? 'rotate-0'
                : 'rotate-0 group-hover:rotate-[32deg] group-focus-within:rotate-[32deg] [@media(hover:none)]:rotate-0'
            }`}
          >
            {/* Lapisan 3: Continuous spin wrapper */}
            <div
              className="relative aspect-square rounded-full bg-[#131418] shadow-lg vinyl-spinning"
              style={{ animationPlayState: isAlbumPlaying ? 'running' : 'paused' }}
            >
              <div
                className="h-full w-full rounded-full opacity-55"
                style={{
                  backgroundImage:
                    'repeating-radial-gradient(circle at center, #131418 0px, #131418 3px, #262930 4px, #131418 5px)',
                }}
              />
              <div className="absolute inset-[35%] rounded-full border border-white/15 bg-[#1f2128]" />
              <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-canvas/80" />
            </div>
          </div>
        </div>

        {/* Hit-area Link tetap statis agar tepi sampul tidak pernah flicker */}
        <Link
          to={`/catalog/${album.collectionId}`}
          tabIndex={-1}
          aria-hidden="true"
          data-cursor="Buka"
          className="relative z-10 block aspect-square rounded-xl"
        >
          {/* Layer bayangan elevasi di-crossfade lewat opacity (GPU-only) */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-xl shadow-md transition-opacity duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isAlbumPlaying
                ? 'opacity-0'
                : 'opacity-100 group-hover:opacity-0 group-focus-within:opacity-0'
            }`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-xl shadow-2xl transition-[opacity,transform] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity ${
              isAlbumPlaying
                ? '-translate-x-1 -translate-y-1 opacity-100'
                : 'translate-x-0 translate-y-0 opacity-0 group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100 group-focus-within:-translate-x-1 group-focus-within:-translate-y-1 group-focus-within:opacity-100 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-0'
            }`}
          />

          {/* Visual sleeve bergerak di dalam hit-area statis */}
          <div
            className={`relative h-full w-full overflow-hidden rounded-xl bg-recessed ring-1 ring-line transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              isAlbumPlaying
                ? '-translate-x-1 -translate-y-1'
                : 'translate-x-0 translate-y-0 group-hover:-translate-x-1 group-hover:-translate-y-1 group-focus-within:-translate-x-1 group-focus-within:-translate-y-1 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:translate-y-0'
            }`}
          >
            <div className="h-full w-full transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] group-focus-within:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100 [@media(hover:none)]:scale-100">
              <ArtworkImage
                src={artwork}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Kilau diagonal matte ultra-tipis khusus desktop pointer presisi */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden overflow-hidden rounded-xl [@media(hover:hover)_and_(pointer:fine)]:block motion-reduce:hidden"
            >
              <span className="absolute -inset-y-1/4 -left-2/3 w-1/2 -translate-x-full rotate-12 bg-gradient-to-r from-transparent via-white/15 to-transparent opacity-0 transition-[transform,opacity] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[360%] group-hover:opacity-100" />
            </span>
          </div>
        </Link>

        {/* Tombol Play/Pause mengambang dengan pointer-events terjaga */}
        <div
          className={`absolute bottom-3 right-12 z-20 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:right-14 motion-reduce:transition-opacity [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:translate-y-0 [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100 ${
            isCurrentAlbum || isLoadingThis
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none translate-y-2 scale-90 opacity-0 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:opacity-100'
          }`}
        >
          <Magnetic strength={0.25} maxOffset={5}>
            <button
              type="button"
              onClick={() => playAlbum(album.collectionId)}
              disabled={isLoadingThis}
              data-cursor={isAlbumPlaying ? 'Jeda' : 'Putar'}
              aria-label={
                isAlbumPlaying
                  ? `Jeda ${album.collectionName}`
                  : `Putar ${album.collectionName}`
              }
              className={`flex h-11 w-11 items-center justify-center rounded-full border border-line shadow-lg transition-[transform,background-color,color] duration-150 active:scale-95 ${
                isCurrentAlbum
                  ? 'bg-accent text-accent-ink'
                  : 'bg-ink text-canvas hover:bg-accent hover:text-accent-ink'
              }`}
            >
              {isLoadingThis ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : isAlbumPlaying ? (
                <Pause className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Play className="h-4 w-4 translate-x-0.5" strokeWidth={1.75} />
              )}
            </button>
          </Magnetic>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2">
        <div>
          <Link
            to={`/catalog/${album.collectionId}`}
            className="line-clamp-1 font-display text-base font-medium tracking-normal text-ink transition-colors hover:text-accent"
          >
            {album.collectionName}
          </Link>
          <p className="mt-0.5 line-clamp-1 text-sm tracking-normal text-ink-secondary">
            {album.artistName}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5 text-xs tracking-normal text-ink-muted">
          {isCurrentAlbum ? (
            <span className="inline-flex items-center gap-1.5 truncate font-medium text-accent">
              <EqualizerBars isPlaying={isAlbumPlaying} />
              <span className="truncate">
                {isAlbumPlaying ? 'Diputar' : 'Dijeda'}
              </span>
            </span>
          ) : (
            <span className="truncate pr-2">
              {album.primaryGenreName || 'Musik'}
            </span>
          )}
          <span className="shrink-0 font-mono tabular-nums">
            {releaseYear}
            {album.trackCount ? ` · ${album.trackCount} lagu` : ''}
          </span>
        </div>
      </div>
    </article>
  )
}
