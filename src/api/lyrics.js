const LRCLIB_BASE = 'https://lrclib.net/api'

export function parseLrc(syncedLyrics) {
  if (!syncedLyrics) return []
  const lines = []
  const pattern = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]\s*(.*)/

  for (const raw of syncedLyrics.split('\n')) {
    const match = raw.match(pattern)
    if (!match) continue
    const minutes = Number(match[1])
    const seconds = Number(match[2])
    const msPart = match[3] ? match[3].padEnd(3, '0') : '0'
    const time = minutes * 60 + seconds + Number(msPart) / 1000
    const text = match[4].trim()
    if (text) {
      lines.push({ time, text })
    }
  }
  return lines.sort((a, b) => a.time - b.time)
}

function cleanQueryText(str = '') {
  return str
    .replace(/\(.*?\)|\[.*?\]/g, '')
    .replace(/\b(feat\.|ft\.|remix|official|audio)\b/gi, '')
    .trim()
}

export async function fetchTrackLyrics(title, artist, { signal } = {}) {
  const cleanTitle = cleanQueryText(title)
  const cleanArtist = cleanQueryText(artist)

  try {
    const exactParams = new URLSearchParams({
      track_name: cleanTitle,
      artist_name: cleanArtist,
    })
    const exactRes = await fetch(
      `${LRCLIB_BASE}/get?${exactParams.toString()}`,
      { signal }
    )
    if (exactRes.ok) {
      const data = await exactRes.json()
      return {
        synced: parseLrc(data.syncedLyrics),
        plain: data.plainLyrics || '',
        instrumental: Boolean(data.instrumental),
      }
    }

    const searchParams = new URLSearchParams({ q: `${cleanTitle} ${cleanArtist}` })
    const searchRes = await fetch(
      `${LRCLIB_BASE}/search?${searchParams.toString()}`,
      { signal }
    )
    if (searchRes.ok) {
      const items = await searchRes.json()
      const best = Array.isArray(items)
        ? items.find((item) => item.syncedLyrics || item.plainLyrics)
        : null
      if (best) {
        return {
          synced: parseLrc(best.syncedLyrics),
          plain: best.plainLyrics || '',
          instrumental: Boolean(best.instrumental),
        }
      }
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    return { synced: [], plain: '', instrumental: false }
  }

  return { synced: [], plain: '', instrumental: false }
}
