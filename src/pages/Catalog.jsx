import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { Search } from 'lucide-react'
import { searchAlbums } from '../api/itunes'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import AlbumCard from '../components/AlbumCard'
import MaskedHeading from '../components/MaskedHeading'
import Magnetic from '../components/Magnetic'

const GENRES = [
  { label: 'Pop Indonesia', query: 'pop indonesia' },
  { label: 'Indie & Alt', query: 'indie rock' },
  { label: 'Jazz', query: 'jazz classic' },
  { label: 'R&B & Soul', query: 'r&b soul' },
  { label: 'City Pop', query: 'city pop' },
  { label: 'Rock', query: 'alternative rock' },
  { label: 'Electronic', query: 'electronic album' },
]

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlQuery = (searchParams.get('q') || '').trim()
  const urlGenreLabel = searchParams.get('genre') || ''

  const activeGenre = urlQuery
    ? null
    : GENRES.find((g) => g.label === urlGenreLabel) || GENRES[0]

  const currentTerm = urlQuery || activeGenre.query
  const currentQueryKey = urlQuery ? `q:${urlQuery}` : `g:${activeGenre.label}`

  useDocumentTitle(
    urlQuery
      ? `Cari "${urlQuery}" Katalog | Hizhi Music`
      : `${activeGenre.label} Katalog | Hizhi Music`
  )

  const [searchInput, setSearchInput] = useState(urlQuery)
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery)
  const [fetchState, setFetchState] = useState({
    key: null,
    albums: [],
    error: null,
  })

  if (prevUrlQuery !== urlQuery) {
    setPrevUrlQuery(urlQuery)
    setSearchInput(urlQuery)
  }

  const loading = fetchState.key !== currentQueryKey
  const albums = loading ? [] : fetchState.albums
  const error = loading ? null : fetchState.error

  useEffect(() => {
    const controller = new AbortController()

    searchAlbums(currentTerm, 15, { signal: controller.signal })
      .then((list) => {
        if (controller.signal.aborted) return
        setFetchState({ key: currentQueryKey, albums: list, error: null })
      })
      .catch((err) => {
        if (err?.name === 'AbortError' || controller.signal.aborted) return
        setFetchState({
          key: currentQueryKey,
          albums: [],
          error: err.message || 'Gagal memuat katalog.',
        })
      })

    return () => {
      controller.abort()
    }
  }, [currentTerm, currentQueryKey])

  const handleGenreSelect = (genre) => {
    setSearchInput('')
    if (genre.label === GENRES[0].label) {
      setSearchParams({})
    } else {
      setSearchParams({ genre: genre.label })
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const trimmed = searchInput.trim()
    if (!trimmed) {
      handleGenreSelect(GENRES[0])
      return
    }
    setSearchParams({ q: trimmed })
  }

  return (
    <section className="mx-auto max-w-6xl px-6 pt-6 sm:pt-8">
      <div className="border-b border-line pb-8">
        <MaskedHeading
          as="h1"
          text="Katalog album musik"
          className="font-display text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl"
        />
        <p className="mt-2 max-w-xl text-sm text-ink-secondary">
          Cari artis, judul album, atau lagu dari seluruh katalog musik lokal dan internasional.
        </p>

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {GENRES.map((genre) => {
              const selected = activeGenre?.label === genre.label
              return (
                <Magnetic key={genre.label} strength={0.14} maxOffset={3}>
                  <button
                    type="button"
                    onClick={() => handleGenreSelect(genre)}
                    aria-pressed={selected}
                    className={`relative inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition-colors duration-150 ${
                      selected
                        ? 'text-canvas'
                        : 'border border-line bg-raised text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="catalog-genre-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-ink"
                      />
                    )}
                    <span className="relative z-10">{genre.label}</span>
                  </button>
                </Magnetic>
              )
            })}
          </div>

          <form onSubmit={handleSearch} className="relative w-full lg:w-72">
            <label htmlFor="catalog-search" className="sr-only">
              Cari artis, album, atau lagu
            </label>
            <input
              id="catalog-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari artis, album, atau lagu"
              className="h-11 w-full rounded-full border border-line bg-raised pl-4 pr-12 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Cari"
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:text-ink"
            >
              <Search className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </form>
        </div>
      </div>

      {urlQuery && !loading && (
        <p className="mt-6 text-sm text-ink-secondary" aria-live="polite">
          Menampilkan {albums.length} album untuk &ldquo;{urlQuery}&rdquo;
        </p>
      )}

      <div className="pt-8">
        {error && (
          <div
            role="alert"
            className="border-t border-line py-4 text-sm text-ink"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="space-y-3">
                <div className="aspect-square rounded-xl bg-recessed" />
                <div className="h-4 w-2/3 rounded bg-recessed" />
                <div className="h-3 w-1/2 rounded bg-recessed" />
              </div>
            ))}
          </div>
        ) : albums.length === 0 ? (
          <div className="border-t border-line py-16 text-center">
            <p className="font-display text-lg font-medium text-ink">
              Album tidak ditemukan
            </p>
            <p className="mt-1 text-sm text-ink-secondary">
              Coba nama artis lain atau kembali ke kategori Pop Indonesia.
            </p>
            <button
              type="button"
              onClick={() => handleGenreSelect(GENRES[0])}
              data-cursor="Lihat"
              className="mt-5 h-11 rounded-full bg-ink px-6 text-sm font-medium text-canvas transition-colors hover:bg-accent hover:text-accent-ink"
            >
              Reset pencarian
            </button>
          </div>
        ) : (
          <div
            key={currentQueryKey}
            className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
          >
            {albums.map((album, idx) => (
              <motion.div
                key={album.collectionId}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min((idx % 3) * 0.05, 0.15),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <AlbumCard album={album} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
