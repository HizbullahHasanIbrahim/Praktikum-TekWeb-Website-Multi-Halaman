import { useEffect, useState } from 'react'
import { fetchTrackLyrics } from '../api/lyrics'

function LyricsPanelContent({ track }) {
  const [lyricsState, setLyricsState] = useState({
    loading: true,
    text: '',
    instrumental: false,
  })

  useEffect(() => {
    const controller = new AbortController()

    fetchTrackLyrics(track.trackName, track.artistName || '', {
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return
        const fullText =
          res.plain ||
          res.synced.map((line) => line.text).join('\n') ||
          ''
        setLyricsState({
          loading: false,
          text: fullText,
          instrumental: res.instrumental,
        })
      })
      .catch((err) => {
        if (err?.name === 'AbortError' || controller.signal.aborted) return
        setLyricsState({ loading: false, text: '', instrumental: false })
      })

    return () => {
      controller.abort()
    }
  }, [track.trackName, track.artistName])

  return (
    <section
      aria-label="Lirik lagu"
      className="border-t border-line pt-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
        <div>
          <h2 className="font-display text-lg font-medium text-ink">
            Lirik lagu
          </h2>
          <p className="mt-0.5 text-xs text-ink-secondary">
            {track.trackName} — {track.artistName}
          </p>
        </div>
        <span className="font-mono text-xs text-ink-muted">LRCLIB</span>
      </div>

      {lyricsState.loading ? (
        <div className="space-y-3 py-4" aria-busy="true">
          <div className="h-4 w-3/4 rounded bg-recessed" />
          <div className="h-4 w-1/2 rounded bg-recessed" />
          <div className="h-4 w-2/3 rounded bg-recessed" />
        </div>
      ) : lyricsState.text ? (
        <pre
          data-lenis-prevent
          className="max-h-80 overflow-y-auto overscroll-contain whitespace-pre-wrap pr-2 font-sans text-sm leading-7 text-ink-secondary"
        >
          {lyricsState.text}
        </pre>
      ) : (
        <p className="text-sm leading-relaxed text-ink-secondary">
          {lyricsState.instrumental
            ? 'Lagu ini tercatat sebagai karya instrumental tanpa lirik vokal.'
            : 'Lirik untuk lagu ini belum tersedia di database publik LRCLIB.'}
        </p>
      )}
    </section>
  )
}

export default function LyricsPanel({ track }) {
  if (!track?.trackName) return null
  return (
    <LyricsPanelContent
      key={track.trackId || `${track.trackName}-${track.artistName}`}
      track={track}
    />
  )
}
