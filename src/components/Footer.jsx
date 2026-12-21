import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowUp } from 'lucide-react'
import RollingText from './RollingText'
import Magnetic from './Magnetic'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function Footer({ onScrollTop }) {
  const footerRef = useRef(null)

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.fromTo(
        '.footer-wordmark',
        { yPercent: -25, opacity: 0.4 },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
          },
        }
      )
    },
    { scope: footerRef }
  )

  return (
    <footer ref={footerRef} className="sticky bottom-0 z-0 bg-recessed text-ink">
      <div className="mx-auto max-w-6xl px-6 pb-36 pt-16 sm:pb-32">
        <div className="grid gap-10 border-b border-line pb-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="footer-wordmark font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-6xl">
              Hizhi Music
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-secondary">
              Ruang arsip katalog album lokal dan internasional lengkap dengan daftar lagu, lirik, dan pratinjau audio lintas halaman.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-ink-secondary md:col-span-5 md:justify-end">
            <Link
              to="/"
              data-cursor="Lihat"
              className="group/roll inline-flex min-h-10 items-center transition-colors hover:text-ink"
            >
              <RollingText>Beranda</RollingText>
            </Link>
            <Link
              to="/catalog"
              data-cursor="Lihat"
              className="group/roll inline-flex min-h-10 items-center transition-colors hover:text-ink"
            >
              <RollingText>Katalog</RollingText>
            </Link>
            <Link
              to="/about"
              data-cursor="Lihat"
              className="group/roll inline-flex min-h-10 items-center transition-colors hover:text-ink"
            >
              <RollingText>Tentang</RollingText>
            </Link>

            <Magnetic strength={0.2} maxOffset={5}>
              <button
                type="button"
                onClick={onScrollTop}
                data-cursor="Naik"
                className="group/roll inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-canvas/70 px-3.5 text-xs font-medium text-ink transition-colors hover:border-ink/30"
              >
                <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.7} />
                <RollingText>Kembali ke atas</RollingText>
              </button>
            </Magnetic>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Hizbullah Hasan Ibrahim. Hak cipta dilindungi.</p>
          <p className="font-mono">Katalog oleh iTunes API &bull; Lirik oleh LRCLIB</p>
        </div>
      </div>
    </footer>
  )
}
