import { useState } from 'react'

export default function ArtworkImage({
  src,
  alt = '',
  loading,
  className = 'h-full w-full object-cover',
}) {
  const [failedSrc, setFailedSrc] = useState(null)
  const isBroken = !src || failedSrc === src

  if (isBroken) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className="flex h-full w-full items-center justify-center bg-recessed text-ink-muted"
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="h-1/3 w-1/3 opacity-55"
        >
          <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="12" stroke="currentColor" strokeWidth="1" strokeOpacity="0.5" />
          <circle cx="24" cy="24" r="4.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailedSrc(src)}
      className={className}
    />
  )
}
