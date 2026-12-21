import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

export default function MaskedHeading({
  as = 'h1',
  text,
  className = '',
}) {
  const containerRef = useRef(null)
  const Tag = as
  const words = typeof text === 'string' ? text.trim().split(/\s+/) : []

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.from('.masked-word', {
        yPercent: 110,
        opacity: 0,
        duration: 0.7,
        stagger: 0.045,
        ease: 'power4.out',
        clearProps: 'transform',
      })
    },
    { scope: containerRef }
  )

  return (
    <Tag ref={containerRef} className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`}>
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top">
            <span className="masked-word inline-block">{word}</span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}
