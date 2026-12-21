import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react'
import { ArrowUpRight, ChevronsLeftRight, Pause, Play } from 'lucide-react'

function isFinePointerDevice() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

const INPUT_GUARD_SELECTOR =
  'input[type="text"], input[type="search"], textarea, select, [contenteditable="true"], [contenteditable=""]'

const BADGE_STYLES = {
  Buka: 'h-[96px] w-[96px] rounded-full bg-ink text-canvas shadow-2xl ring-1 ring-canvas/20',
  Putar: 'h-[92px] w-[92px] rounded-full bg-accent text-accent-ink shadow-2xl',
  Jeda: 'h-[92px] w-[92px] rounded-full bg-accent text-accent-ink shadow-2xl',
  Geser: 'h-[44px] w-[104px] rounded-full bg-ink text-canvas shadow-xl ring-1 ring-canvas/15',
  Lihat: 'h-[44px] min-w-[88px] px-5 rounded-full bg-ink text-canvas shadow-xl ring-1 ring-canvas/15',
  Salin: 'h-[44px] min-w-[88px] px-5 rounded-full bg-ink text-canvas shadow-xl ring-1 ring-canvas/15',
  Disalin: 'h-[44px] min-w-[96px] px-5 rounded-full bg-accent text-accent-ink shadow-xl',
  Naik: 'h-[44px] min-w-[88px] px-5 rounded-full bg-ink text-canvas shadow-xl ring-1 ring-canvas/15',
  Tema: 'h-[44px] min-w-[88px] px-5 rounded-full bg-ink text-canvas shadow-xl ring-1 ring-canvas/15',
}

function CursorBadgeContent({ mode }) {
  if (mode === 'Buka') {
    return (
      <span className="flex flex-col items-center justify-center gap-0.5">
        <ArrowUpRight className="h-[18px] w-[18px]" strokeWidth={2} />
        <span className="font-display text-[15px] font-semibold tracking-normal">
          Buka
        </span>
      </span>
    )
  }

  if (mode === 'Putar' || mode === 'Jeda') {
    const Icon = mode === 'Jeda' ? Pause : Play
    return (
      <span className="flex flex-col items-center justify-center gap-0.5">
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
        <span className="font-display text-[15px] font-semibold tracking-normal">
          {mode}
        </span>
      </span>
    )
  }

  if (mode === 'Geser') {
    return (
      <span className="flex items-center justify-center gap-1.5">
        <ChevronsLeftRight className="h-4 w-4" strokeWidth={2} />
        <span className="font-display text-sm font-semibold tracking-normal">
          Geser
        </span>
      </span>
    )
  }

  return (
    <span className="font-display text-sm font-semibold tracking-normal">
      {mode}
    </span>
  )
}

export default function StudioCursor() {
  const prefersReduced = useReducedMotion()
  const { pathname } = useLocation()
  const [finePointer, setFinePointer] = useState(isFinePointerDevice)
  const [visible, setVisible] = useState(false)
  const [mode, setMode] = useState('default')
  const [isInteractive, setIsInteractive] = useState(false)
  const [isPressed, setIsPressed] = useState(false)

  const lastPosRef = useRef({ x: -120, y: -120 })
  const activeRef = useRef(false)

  const rawX = useMotionValue(-120)
  const rawY = useMotionValue(-120)

  const dotX = useSpring(rawX, { stiffness: 700, damping: 40, mass: 0.25 })
  const dotY = useSpring(rawY, { stiffness: 700, damping: 40, mass: 0.25 })
  const shellX = useSpring(rawX, { stiffness: 260, damping: 24, mass: 0.6 })
  const shellY = useSpring(rawY, { stiffness: 260, damping: 24, mass: 0.6 })

  const evaluateTarget = useCallback((target) => {
    if (!(target instanceof Element)) {
      setMode((prev) => (prev === 'default' ? prev : 'default'))
      setIsInteractive((prev) => (prev ? false : prev))
      return
    }

    if (target.closest(INPUT_GUARD_SELECTOR)) {
      activeRef.current = false
      setVisible((prev) => (prev ? false : prev))
      setMode((prev) => (prev === 'default' ? prev : 'default'))
      setIsInteractive((prev) => (prev ? false : prev))
      return
    }

    setVisible((prev) => (prev ? prev : true))

    const cursorEl = target.closest('[data-cursor]')
    const nextMode = cursorEl?.getAttribute('data-cursor') || 'default'
    setMode((prev) => (prev === nextMode ? prev : nextMode))

    const nextInteractive =
      nextMode === 'default' &&
      Boolean(target.closest('a, button, [role="button"], summary, label'))
    setIsInteractive((prev) => (prev === nextInteractive ? prev : nextInteractive))
  }, [])

  const syncCursorFromPoint = useCallback(() => {
    if (!activeRef.current) return
    const { x, y } = lastPosRef.current
    if (x < 0 || y < 0) return
    const el = document.elementFromPoint(x, y)
    evaluateTarget(el)
  }, [evaluateTarget])

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const onChange = (e) => setFinePointer(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!finePointer || prefersReduced) return

    let scrollRaf = 0
    let mutationRaf = 0
    let clickRaf = 0

    const onPointerMove = (e) => {
      if (e.pointerType !== 'mouse') return
      lastPosRef.current = { x: e.clientX, y: e.clientY }
      activeRef.current = true
      rawX.set(e.clientX)
      rawY.set(e.clientY)
      evaluateTarget(e.target)
    }

    const onScroll = () => {
      if (!activeRef.current || scrollRaf) return
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0
        syncCursorFromPoint()
      })
    }

    const onClick = () => {
      if (!activeRef.current) return
      cancelAnimationFrame(clickRaf)
      clickRaf = requestAnimationFrame(() => {
        syncCursorFromPoint()
      })
    }

    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse') setIsPressed(true)
    }

    const onPointerUp = () => {
      setIsPressed(false)
    }

    const onFocusIn = (e) => {
      if (e.target instanceof Element && e.target.closest(INPUT_GUARD_SELECTOR)) {
        activeRef.current = false
        setVisible(false)
        setMode('default')
        setIsInteractive(false)
      }
    }

    const hideCursor = () => {
      activeRef.current = false
      setVisible(false)
      setIsPressed(false)
      setMode('default')
      setIsInteractive(false)
    }

    const observer = new MutationObserver(() => {
      if (!activeRef.current || mutationRaf) return
      mutationRaf = requestAnimationFrame(() => {
        mutationRaf = 0
        syncCursorFromPoint()
      })
    })
    observer.observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: ['data-cursor'],
    })

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('click', onClick, { capture: true, passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('focusin', onFocusIn)
    window.addEventListener('blur', hideCursor)
    document.addEventListener('mouseleave', hideCursor)

    return () => {
      cancelAnimationFrame(scrollRaf)
      cancelAnimationFrame(mutationRaf)
      cancelAnimationFrame(clickRaf)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('click', onClick, { capture: true })
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('focusin', onFocusIn)
      window.removeEventListener('blur', hideCursor)
      document.removeEventListener('mouseleave', hideCursor)
    }
  }, [evaluateTarget, finePointer, prefersReduced, rawX, rawY, syncCursorFromPoint])

  useEffect(() => {
    if (!finePointer || prefersReduced || !activeRef.current) return
    const rafId = requestAnimationFrame(() => {
      syncCursorFromPoint()
    })
    return () => cancelAnimationFrame(rafId)
  }, [pathname, finePointer, prefersReduced, syncCursorFromPoint])

  if (!finePointer || prefersReduced) return null

  const hasCustomBadge = mode !== 'default' && Boolean(BADGE_STYLES[mode])
  const badgeClass = BADGE_STYLES[mode] || ''

  return (
    <>
      {/* Lapisan 2: Outer Ring / Badge Shell */}
      <motion.div
        aria-hidden="true"
        style={{ x: shellX, y: shellY }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.16 }}
        className="pointer-events-none fixed left-0 top-0 z-[9998]"
      >
        <div className="-translate-x-1/2 -translate-y-1/2">
          <AnimatePresence mode="wait" initial={false}>
            {hasCustomBadge ? (
              <motion.div
                key={`badge-${mode === 'Putar' || mode === 'Jeda' ? 'playback' : mode === 'Salin' || mode === 'Disalin' ? 'copy' : mode}`}
                initial={{ opacity: 0, scale: 0.45 }}
                animate={{
                  opacity: 1,
                  scale: isPressed ? 0.88 : 1,
                }}
                exit={{ opacity: 0, scale: 0.45 }}
                transition={{
                  type: 'spring',
                  stiffness: 340,
                  damping: 24,
                }}
                className={`flex items-center justify-center ${badgeClass}`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={mode}
                    initial={{ opacity: 0, scale: 0.72, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.78, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-center justify-center"
                  >
                    <CursorBadgeContent mode={mode} />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="idle-ring"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{
                  opacity: 1,
                  scale: isPressed ? 0.88 : isInteractive ? 1.4 : 1,
                }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{
                  type: 'spring',
                  stiffness: 340,
                  damping: 24,
                }}
                className={`h-[40px] w-[40px] rounded-full border-[1.5px] transition-colors duration-200 ${
                  isInteractive
                    ? 'border-accent/70 bg-accent/10'
                    : 'border-ink/50 bg-transparent'
                }`}
              />
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Lapisan 1: Dot Inti Presisi */}
      <motion.div
        aria-hidden="true"
        style={{ x: dotX, y: dotY }}
        animate={{ opacity: visible && !hasCustomBadge ? 1 : 0 }}
        transition={{ duration: 0.14 }}
        className="pointer-events-none fixed left-0 top-0 z-[9999]"
      >
        <div className="-translate-x-1/2 -translate-y-1/2">
          <motion.div
            animate={{
              scale: hasCustomBadge
                ? 0
                : isPressed
                  ? 0.8
                  : isInteractive
                    ? 0.6
                    : 1,
            }}
            transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            className="h-[10px] w-[10px] rounded-full bg-ink"
          />
        </div>
      </motion.div>
    </>
  )
}
