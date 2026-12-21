import { Disc3 } from 'lucide-react'
import { useAudio } from '../hooks/useAudio'

const RING_RADIUS = 13.5
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export default function NavProgressDisc() {
  const { currentTrack, isPlaying, currentTime, duration } = useAudio()

  const progress =
    currentTrack && duration > 0
      ? Math.min(1, Math.max(0, currentTime / duration))
      : 0
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress)

  return (
    <span className="relative flex h-7 w-7 shrink-0 items-center justify-center sm:h-8 sm:w-8">
      <svg
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
      >
        <circle
          cx="16"
          cy="16"
          r={RING_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-line"
        />
        <circle
          cx="16"
          cy="16"
          r={RING_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className={`text-accent transition-[stroke-dashoffset,opacity] duration-150 ease-linear ${
            currentTrack ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </svg>
      <Disc3
        className="h-4 w-4 text-accent vinyl-spinning sm:h-[17px] sm:w-[17px]"
        style={{ animationPlayState: isPlaying ? 'running' : 'paused' }}
        strokeWidth={1.7}
      />
    </span>
  )
}
