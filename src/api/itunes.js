const BASE_URL = import.meta.env.DEV
  ? '/api/itunes'
  : 'https://itunes.apple.com'

const albumCache = new Map()

export function getHiResArtwork(url, size = 600) {
  if (!url) return ''
  return url.replace(/\d+x\d+bb/, `${size}x${size}bb`)
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function formatDurationMs(ms) {
  if (!ms) return '0:00'
  return formatTime(ms / 1000)
}

function dedupeAlbums(items) {
  const seen = new Set()
  const unique = []
  for (const item of items) {
    if (!item?.collectionId || !item?.artworkUrl100) continue
    if (seen.has(item.collectionId)) continue
    seen.add(item.collectionId)
    unique.push(item)
  }
  return unique
}

export async function searchAlbums(
  term = 'pop indonesia',
  limit = 15,
  { signal } = {}
) {
  const albumUrl = `${BASE_URL}/search?term=${encodeURIComponent(
    term
  )}&entity=album&country=ID&limit=${limit}`
  const res = await fetch(albumUrl, { signal })
  if (!res.ok) throw new Error('Gagal memuat katalog dari iTunes API.')
  const data = await res.json()
  const albums = dedupeAlbums(data.results || [])

  if (albums.length > 0) return albums

  // Fallback jika kata kunci berupa judul lagu spesifik
  const songUrl = `${BASE_URL}/search?term=${encodeURIComponent(
    term
  )}&entity=song&country=ID&limit=${limit}`
  const songRes = await fetch(songUrl, { signal })
  if (!songRes.ok) return []
  const songData = await songRes.json()
  return dedupeAlbums(songData.results || [])
}

export async function getCuratedHomeAlbums({ signal } = {}) {
  const queries = ['Tulus', 'Radiohead', 'NIKI', 'Miles Davis']
  const settled = await Promise.allSettled(
    queries.map((q) => searchAlbums(q, 2, { signal }))
  )
  const combined = settled
    .filter((r) => r.status === 'fulfilled')
    .flatMap((r) => r.value)
  return dedupeAlbums(combined).slice(0, 6)
}

export async function getAlbumDetail(id, { signal } = {}) {
  const key = String(id)
  if (albumCache.has(key)) {
    return albumCache.get(key)
  }

  const url = `${BASE_URL}/lookup?id=${encodeURIComponent(key)}&entity=song&country=ID`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error('Gagal memuat detail album.')
  const data = await res.json()
  if (!data.results || data.results.length === 0) return null

  const album = data.results[0]
  const tracks = data.results
    .slice(1)
    .filter((item) => item.wrapperType === 'track')

  const result = { album, tracks }
  albumCache.set(key, result)
  return result
}
