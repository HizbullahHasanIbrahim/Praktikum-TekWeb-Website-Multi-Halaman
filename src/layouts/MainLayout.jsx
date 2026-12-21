import { Suspense, useCallback, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import MiniPlayer from '../components/MiniPlayer'
import StudioCursor from '../components/StudioCursor'

gsap.registerPlugin(ScrollTrigger)

function PageFallback() {
  return (
    <div className="mx-auto max-w-6xl px-6 pt-12" aria-busy="true">
      <div className="h-9 w-56 rounded-lg bg-recessed" />
      <div className="mt-8 grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="space-y-3">
            <div className="aspect-square rounded-xl bg-recessed" />
            <div className="h-4 w-2/3 rounded bg-recessed" />
            <div className="h-3 w-1/2 rounded bg-recessed" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MainLayout() {
  const lenisRef = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo(0, 0)
    }
    const timer = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 340)
    return () => clearTimeout(timer)
  }, [pathname])

  const handleScrollTop = useCallback(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (lenisRef.current && !prefersReduced) {
      lenisRef.current.scrollTo(0, { duration: 1.1 })
      return
    }
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    })
  }, [])

  return (
    <div className="min-h-screen bg-recessed">
      <StudioCursor />
      <Navbar />

      <div className="relative z-10 flex min-h-screen flex-col rounded-b-3xl border-b border-line bg-canvas shadow-xl">
        <main className="flex-1 pb-28 pt-24 sm:pt-28">
          <Suspense fallback={<PageFallback />}>
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <Outlet />
            </motion.div>
          </Suspense>
        </main>
      </div>

      <Footer onScrollTop={handleScrollTop} />
      <MiniPlayer />
    </div>
  )
}
