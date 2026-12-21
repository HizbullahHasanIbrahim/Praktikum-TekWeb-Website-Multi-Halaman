import { useState } from 'react'
import { formatTime } from '../api/itunes'

export default function SeekBar({
  currentTime,
  duration,
  onSeek,
  disabled = false,
  compact = false,
}) {
  const [hoverRatio, setHoverRatio] = useState(null)

  const safeDuration = duration > 0 ? duration : 0
  const ratio =
    safeDuration > 0 ? Math.min(1, Math.max(0, currentTime / safeDuration)) : 0

  const handlePointerMove = (e) => {
    if (disabled || safeDuration === 0 || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width <= 0) return
    const nextRatio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    setHoverRatio(nextRatio)
  }

  const handlePointerLeave = () => {
    setHoverRatio(null)
  }

  return (
    <div className="w-full" data-cursor={disabled ? undefined : 'Geser'}>
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`group/seek relative flex items-center ${
          compact ? 'h-7' : 'h-8'
        }`}
      >
        {hoverRatio !== null && !disabled && safeDuration > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 z-20 -translate-x-1/2 rounded-md border border-line bg-raised px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-ink shadow-xs"
            style={{
              left: `${Math.min(94, Math.max(6, hoverRatio * 100))}%`,
            }}
          >
            {formatTime(hoverRatio * safeDuration)}
          </div>
        )}

        <input
          type="range"
          min={0}
          max={safeDuration || 30}
          step={0.25}
          value={Math.min(currentTime, safeDuration || 30)}
          disabled={disabled || safeDuration === 0}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Atur posisi detik pratinjau"
          aria-valuetext={`${formatTime(currentTime)} dari ${formatTime(safeDuration)}`}
          className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />

        <div className="relative h-1 w-full overflow-hidden rounded-full bg-ink/15 transition-transform duration-150 ease-out group-hover/seek:scale-y-150 peer-focus-visible:outline-2 peer-focus-visible:outline-accent peer-focus-visible:outline-offset-4">
          {hoverRatio !== null && !disabled && safeDuration > 0 && (
            <div
              aria-hidden="true"
              className="absolute inset-0 origin-left rounded-full bg-ink/20"
              style={{ transform: `scaleX(${hoverRatio})` }}
            />
          )}
          <div
            className="relative h-full w-full origin-left rounded-full bg-accent transition-transform duration-75 ease-linear"
            style={{ transform: `scaleX(${ratio})` }}
          />
        </div>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-canvas bg-ink transition-[left,transform] duration-100 group-hover/seek:scale-125 peer-focus-visible:scale-125 peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-raised"
          style={{ left: `${ratio * 100}%` }}
        />
      </div>

      <div
        className={`flex items-center justify-between font-mono tabular-nums text-ink-muted ${
          compact ? 'text-[11px]' : 'mt-1 text-xs'
        }`}
      >
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(safeDuration)}</span>
      </div>
    </div>
  )
}
