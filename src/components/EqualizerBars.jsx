export default function EqualizerBars({ isPlaying = false, className = '' }) {
  const delays = ['0ms', '180ms', '340ms']

  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-3 items-end gap-[2px] ${className}`}
    >
      {delays.map((delay, idx) => (
        <span
          key={idx}
          className="eq-bar w-[2.5px] rounded-full bg-current"
          style={{
            height: '100%',
            animationDelay: delay,
            animationPlayState: isPlaying ? 'running' : 'paused',
          }}
        />
      ))}
    </span>
  )
}
