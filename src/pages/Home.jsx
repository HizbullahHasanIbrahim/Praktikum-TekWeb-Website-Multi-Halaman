import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Loader2, Pause, Play } from 'lucide-react'
import { getCuratedHomeAlbums, getHiResArtwork } from '../api/itunes'
import { useAudio } from '../hooks/useAudio'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import VinylStage from '../components/VinylStage'
import AlbumCard from '../components/AlbumCard'
import MaskedHeading from '../components/MaskedHeading'
import Magnetic from '../components/Magnetic'
import RollingText from '../components/RollingText'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function Home() {
  useDocumentTitle('Hizhi Music Arsip Katalog Musik')

  const containerRef = useRef(null)
  const [albums, setAlbums] = useState([])
  const [loading, setLoading] = useState(true)
  const { currentTrack, isPlaying, loadingAlbumId, playAlbum } = useAudio()

  useEffect(() => {
    const controller = new AbortController()
    getCuratedHomeAlbums({ signal: controller.signal })
      .then((list) => {
        if (!controller.signal.aborted) {
          setAlbums(list)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => {
      controller.abort()
    }
  }, [])

  const heroAlbum = albums[0] || null
  const isHeroPlaying = Boolean(
    heroAlbum && currentTrack?.collectionId === heroAlbum.collectionId && isPlaying
  )
  const isHeroLoading = Boolean(
    heroAlbum && loadingAlbumId === heroAlbum.collectionId
  )

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      })

      gsap.to('.vinyl-stage-cover', {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-band',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      gsap.to('.vinyl-stage-disc', {
        yPercent: -4,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-band',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      gsap.to('.vinyl-stage-disc-scroll', {
        rotate: 36,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-band',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      })
    },
    { scope: containerRef }
  )

  useGSAP(
    () => {
      if (loading || albums.length === 0) return
      ScrollTrigger.refresh()
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      gsap.from('.home-album-item', {
        opacity: 0,
        y: 28,
        scale: 0.97,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.home-album-grid',
          start: 'top 88%',
          once: true,
        },
      })
    },
    { scope: containerRef, dependencies: [loading, albums.length] }
  )

  return (
    <div ref={containerRef}>
      <section className="hero-band mx-auto max-w-6xl px-6 pb-16 pt-6 md:pb-20 md:pt-12">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <MaskedHeading
              as="h1"
              text="Jelajahi katalog album lengkap dalam ruang dengar berlapis"
              className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl"
            />
            <p className="hero-stagger mt-6 max-w-lg text-base leading-relaxed text-ink-secondary">
              Temukan rilisan musisi Indonesia hingga katalog global, buka daftar lagu lengkap beserta liriknya, dan putar pratinjau audio yang terus menyala saat berpindah halaman.
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3">
              <Magnetic strength={0.22} maxOffset={6}>
                <Link
                  to="/catalog"
                  data-cursor="Lihat"
                  className="group/roll inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-sm font-medium tracking-normal text-canvas transition-colors duration-150 hover:bg-accent hover:text-accent-ink"
                >
                  <RollingText>Buka katalog</RollingText>
                </Link>
              </Magnetic>

              {heroAlbum && (
                <Magnetic strength={0.22} maxOffset={6}>
                  <button
                    type="button"
                    onClick={() => playAlbum(heroAlbum.collectionId)}
                    disabled={isHeroLoading}
                    data-cursor={isHeroPlaying ? 'Jeda' : 'Putar'}
                    className="group/roll inline-flex h-11 items-center gap-2 rounded-full border border-line bg-raised px-5 text-sm font-medium tracking-normal text-ink transition-colors duration-150 hover:border-ink/30"
                  >
                    {isHeroLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.6} />
                    ) : isHeroPlaying ? (
                      <Pause className="h-4 w-4" strokeWidth={1.6} />
                    ) : (
                      <Play className="h-4 w-4" strokeWidth={1.6} />
                    )}
                    <RollingText>
                      {isHeroPlaying ? 'Jeda sorotan' : 'Putar sorotan'}
                    </RollingText>
                  </button>
                </Magnetic>
              )}
            </div>

            {heroAlbum && (
              <div className="hero-stagger mt-10 flex items-center justify-between border-t border-line pt-4 text-sm tracking-normal">
                <div className="min-w-0 pr-4">
                  <p className="text-xs text-ink-muted">Album sorotan</p>
                  <Link
                    to={`/catalog/${heroAlbum.collectionId}`}
                    data-cursor="Buka"
                    className="mt-0.5 block truncate font-display font-medium text-ink hover:text-accent"
                  >
                    {heroAlbum.collectionName} | {heroAlbum.artistName}
                  </Link>
                </div>
                <span className="shrink-0 font-mono text-xs tabular-nums text-ink-muted">
                  {heroAlbum.trackCount} lagu
                </span>
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <VinylStage
              artwork={heroAlbum ? getHiResArtwork(heroAlbum.artworkUrl100, 1000) : ''}
              title={heroAlbum?.collectionName || 'Sorotan Hizhi Music'}
              isSpinning={isHeroPlaying}
              coverHref={
                heroAlbum ? `/catalog/${heroAlbum.collectionId}` : null
              }
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl border-t border-line px-6 pt-16">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl">
              Pilihan rak arsip
            </h2>
            <p className="mt-1 text-sm tracking-normal text-ink-secondary">
              Klik sampul untuk melihat daftar lagu dan lirik lengkap, atau putar langsung dari kartu.
            </p>
          </div>
          <Link
            to="/catalog"
            data-cursor="Lihat"
            className="group/roll inline-flex min-h-10 shrink-0 items-center text-sm font-medium tracking-normal text-accent hover:underline"
          >
            <RollingText>Lihat semua</RollingText>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-x-7 gap-y-10 pb-8 lg:pb-16 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="space-y-3">
                <div className="aspect-square rounded-xl bg-recessed" />
                <div className="h-4 w-2/3 rounded bg-recessed" />
                <div className="h-3 w-1/2 rounded bg-recessed" />
              </div>
            ))}
          </div>
        ) : (
          <div className="home-album-grid grid grid-cols-1 gap-x-7 gap-y-10 pb-8 lg:pb-16 sm:grid-cols-2 lg:grid-cols-3 lg:[&>*:nth-child(3n+2)]:translate-y-8">
            {albums.map((album) => (
              <div key={album.collectionId} className="home-album-item">
                <AlbumCard album={album} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
