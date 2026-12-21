import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

export default function Magnetic({
  children,
  strength = 0.25,
  maxOffset = 7,
  className = '',
}) {
  const ref = useRef(null)
  const prefersReduced = useReducedMotion()
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)

  const x = useSpring(rawX, { stiffness: 350, damping: 20, mass: 0.4 })
  const y = useSpring(rawY, { stiffness: 350, damping: 20, mass: 0.4 })

  const handlePointerMove = (e) => {
    if (prefersReduced || e.pointerType !== 'mouse') return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = ref.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * strength
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * strength

    rawX.set(Math.max(-maxOffset, Math.min(maxOffset, offsetX)))
    rawY.set(Math.max(-maxOffset, Math.min(maxOffset, offsetY)))
  }

  const handlePointerLeave = () => {
    rawX.set(0)
    rawY.set(0)
  }

  return (
    <motion.span
      ref={ref}
      style={prefersReduced ? undefined : { x, y }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.span>
  )
}
