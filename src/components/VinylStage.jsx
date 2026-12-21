import { useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react'
import ArtworkImage from './ArtworkImage'

export default function VinylStage({
  artwork,
  title = '',
  isSpinning = false,
  showTonearm = false,
  interactive = true,
  showStatus = true,
  coverHref = null,
}) {
  const stageRef = useRef(null)
  const prefersReduced = useReducedMotion()

  const rawTiltX = useMotionValue(0)
  const rawTiltY = useMotionValue(0)
  const rawGlintOpacity = useMotionValue(0)

  const tiltX = useSpring(rawTiltX, { stiffness: 220, damping: 24, mass: 0.5 })
  const tiltY = useSpring(rawTiltY, { stiffness: 220, damping: 24, mass: 0.5 })
  const glintOpacity = useSpring(rawGlintOpacity, { stiffness: 260, damping: 28 })
  const lampRotate = useTransform(tiltY, [-6, 6], [-12, 12])

  const handlePointerMove = (e) => {
    if (!interactive || prefersReduced || e.pointerType !== 'mouse') return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return

    const normX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    const normY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
    const px = normX - 0.5
    const py = normY - 0.5

    rawTiltX.set(-py * 8)
    rawTiltY.set(px * 10)
    rawGlintOpacity.set(1)

    el.style.setProperty('--glint-x', `${Math.round(normX * 100)}%`)
    el.style.setProperty('--glint-y', `${Math.round(normY * 100)}%`)
  }

  const handlePointerLeave = () => {
    rawTiltX.set(0)
    rawTiltY.set(0)
    rawGlintOpacity.set(0)
  }

  const coverContent = artwork ? (
    <>
      <div
        className={`h-full w-full transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          coverHref
            ? 'group-hover/hero-cover:scale-[1.035] group-focus-visible/hero-cover:scale-[1.035] [@media(hover:none)]:scale-100'
            : ''
        }`}
      >
        <ArtworkImage
          src={artwork}
          alt={title}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Specular light sheen mengikuti koordinat kursor (nol re-render React) */}
      <motion.div
        aria-hidden="true"
        style={{
          opacity: glintOpacity,
          background:
            'radial-gradient(circle at var(--glint-x, 50%) var(--glint-y, 50%), rgba(255, 255, 255, 0.16) 0%, transparent 58%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Kilau diagonal matte saat hero cover clickable di-hover */}
      {coverHref && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden overflow-hidden rounded-xl [@media(hover:hover)_and_(pointer:fine)]:block motion-reduce:hidden"
        >
          <span className="absolute -inset-y-1/4 -left-2/3 w-1/2 -translate-x-full rotate-12 bg-gradient-to-r from-transparent via-white/15 to-transparent opacity-0 transition-[transform,opacity] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/hero-cover:translate-x-[360%] group-hover/hero-cover:opacity-100" />
        </span>
      )}
    </>
  ) : (
    <div className="flex h-full w-full items-center justify-center text-sm text-ink-muted">
      Tanpa sampul
    </div>
  )

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="depth-perspective relative py-2"
    >
      {/* Atmospheric Cover Bleed di belakang panggung turntable */}
      {showStatus && artwork && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-12 -z-10 select-none overflow-hidden"
          style={{
            maskImage: 'radial-gradient(circle, black 0%, transparent 70%)',
            WebkitMaskImage:
              'radial-gradient(circle, black 0%, transparent 70%)',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={artwork}
              src={artwork}
              alt=""
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full scale-125 object-cover opacity-[0.10] blur-2xl dark:opacity-[0.16]"
            />
          </AnimatePresence>
        </div>
      )}

      <motion.div
        style={
          interactive && !prefersReduced
            ? { rotateX: tiltX, rotateY: tiltY }
            : undefined
        }
        className="preserve-3d relative mx-auto max-w-md"
      >
        <div className="relative pr-14 sm:pr-20">
          {/* Lapisan piringan hitam (sumbu Z belakang + refleksi lampu studio terpisah) */}
          <div
            className="vinyl-stage-disc absolute right-0 top-1/2 w-[78%] -translate-y-1/2"
            style={{ transform: 'translateZ(12px)' }}
          >
            <div className="vinyl-stage-disc-scroll relative">
              <div
                className="relative aspect-square rounded-full bg-[#111215] shadow-2xl vinyl-spinning"
                style={{ animationPlayState: isSpinning ? 'running' : 'paused' }}
              >
                <div
                  className="absolute inset-0 rounded-full opacity-60"
                  style={{
                    backgroundImage:
                      'repeating-radial-gradient(circle at center, #111215 0px, #111215 3px, #262930 4px, #111215 5px)',
                  }}
                />
                <div className="absolute inset-[31%] overflow-hidden rounded-full border-2 border-[#2a2d34] bg-raised">
                  {artwork && (
                    <ArtworkImage
                      src={artwork}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-recessed" />
              </div>

              {/* Kilau lampu studio terpisah dari rotasi piringan */}
              <motion.div
                aria-hidden="true"
                style={{
                  rotate: interactive && !prefersReduced ? lampRotate : 0,
                  background:
                    'conic-gradient(from 35deg, transparent 0deg, #ffffff 30deg, transparent 65deg, transparent 215deg, #ffffff 245deg, transparent 280deg)',
                }}
                className="pointer-events-none absolute inset-0 rounded-full opacity-20"
              />
            </div>
          </div>

          {/* Tonearm mekanis di sumbu Z paling depan */}
          {showTonearm && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-1 top-3 z-20 origin-top-right transition-transform duration-700 ease-out motion-reduce:transition-none"
              style={{
                transform: `translateZ(56px) rotate(${isSpinning ? '22deg' : '2deg'})`,
              }}
            >
              <div className="flex flex-col items-end">
                <div className="h-6 w-6 rounded-full border border-line bg-raised shadow-md" />
                <div className="mr-2.5 -mt-1 h-28 w-1 rounded-full bg-ink-secondary/80 sm:h-36" />
                <div className="mr-1.5 -mt-1 h-5 w-3 rounded-sm bg-accent" />
              </div>
            </div>
          )}

          {/* Sampul album melayang di sumbu Z depan */}
          {coverHref ? (
            <Link
              to={coverHref}
              data-cursor="Buka"
              aria-label={`Buka detail album ${title}`}
              className="group/hero-cover vinyl-stage-cover elevated-stage relative z-10 block aspect-square overflow-hidden rounded-xl bg-raised ring-1 ring-line"
              style={{ transform: 'translateZ(42px)' }}
            >
              {coverContent}
            </Link>
          ) : (
            <div
              className="vinyl-stage-cover elevated-stage relative z-10 aspect-square overflow-hidden rounded-xl bg-raised ring-1 ring-line"
              style={{ transform: 'translateZ(42px)' }}
            >
              {coverContent}
            </div>
          )}
        </div>

        {/* Bayangan lantai netral di bawah piringan */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto mt-5 h-6 w-[80%] rounded-full opacity-45 blur-lg"
          style={{
            background:
              'radial-gradient(closest-side, rgba(18, 19, 22, 0.55), transparent)',
          }}
        />
      </motion.div>

      {showStatus && artwork && (
        <div className="mx-auto mt-3 flex max-w-md items-center justify-between font-mono text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
                isSpinning ? 'bg-accent' : 'bg-ink-muted/50'
              }`}
            />
            <span>{isSpinning ? '33 RPM · Diputar' : 'Siaga'}</span>
          </span>
          <span>STEREO</span>
        </div>
      )}
    </div>
  )
}
