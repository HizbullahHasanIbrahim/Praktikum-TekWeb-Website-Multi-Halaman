import { useCallback, useEffect, useRef, useState } from 'react'
import { getAlbumDetail } from '../api/itunes'
import { AudioContext } from './audioContext'
import { useToast } from '../hooks/useToast'

export function AudioProvider({ children }) {
  const audioRef = useRef(null)
  const queueRef = useRef([])
  const currentTrackRef = useRef(null)
  const isPlayingRef = useRef(false)
  const isMutedRef = useRef(false)
  const durationRef = useRef(0)
  const pendingSeekRef = useRef(null)
  const latestAlbumReqRef = useRef(0)
  const { showToast } = useToast()

  const [currentTrack, setCurrentTrack] = useState(null)
  const [queue, setQueue] = useState([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBuffering, setIsBuffering] = useState(false)
  const [loadingAlbumId, setLoadingAlbumId] = useState(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.85)
  const [isMuted, setIsMuted] = useState(false)
  const [audioError, setAudioError] = useState(null)

  useEffect(() => {
    queueRef.current = queue
  }, [queue])

  useEffect(() => {
    currentTrackRef.current = currentTrack
  }, [currentTrack])

  useEffect(() => {
    isPlayingRef.current = isPlaying
  }, [isPlaying])

  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  useEffect(() => {
    durationRef.current = duration
  }, [duration])

  const startTrack = useCallback((track, startAtSeconds = null) => {
    const audio = audioRef.current
    if (!audio || !track?.previewUrl) return

    const hasPendingSeek =
      Number.isFinite(startAtSeconds) && startAtSeconds > 0
    pendingSeekRef.current = hasPendingSeek ? startAtSeconds : null

    setAudioError(null)
    setIsBuffering(true)
    setCurrentTrack(track)
    currentTrackRef.current = track
    setCurrentTime(hasPendingSeek ? startAtSeconds : 0)
    setDuration(30)
    durationRef.current = 30

    audio.src = track.previewUrl
    audio.load()
    audio.play().catch(() => {
      setIsBuffering(false)
    })
  }, [])

  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'metadata'
    audio.volume = 0.85
    audioRef.current = audio

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0)
    const onLoadedMetadata = () => {
      const nextDuration =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : durationRef.current
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration)
        durationRef.current = audio.duration
      }
      if (pendingSeekRef.current !== null) {
        const clamped = Math.max(
          0,
          Math.min(pendingSeekRef.current, nextDuration || 30)
        )
        audio.currentTime = clamped
        setCurrentTime(clamped)
        pendingSeekRef.current = null
      }
      setIsBuffering(false)
    }
    const onWaiting = () => setIsBuffering(true)
    const onCanPlay = () => setIsBuffering(false)
    const onPlaying = () => {
      setIsPlaying(true)
      isPlayingRef.current = true
      setIsBuffering(false)
      setAudioError(null)
    }
    const onPause = () => {
      setIsPlaying(false)
      isPlayingRef.current = false
    }
    const onEnded = () => {
      const list = queueRef.current
      const active = currentTrackRef.current
      const idx = list.findIndex((t) => t.trackId === active?.trackId)
      if (idx >= 0 && idx < list.length - 1) {
        startTrack(list[idx + 1])
      } else {
        setIsPlaying(false)
        isPlayingRef.current = false
        setCurrentTime(0)
      }
    }
    const onError = () => {
      pendingSeekRef.current = null
      setIsPlaying(false)
      isPlayingRef.current = false
      setIsBuffering(false)
      setAudioError('Pratinjau audio tidak tersedia untuk lagu ini.')
    }

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('waiting', onWaiting)
    audio.addEventListener('canplay', onCanPlay)
    audio.addEventListener('playing', onPlaying)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('error', onError)

    return () => {
      audio.pause()
      audio.src = ''
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('waiting', onWaiting)
      audio.removeEventListener('canplay', onCanPlay)
      audio.removeEventListener('playing', onPlaying)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('error', onError)
    }
  }, [startTrack])

  const seek = useCallback((targetSeconds) => {
    const audio = audioRef.current
    if (!audio || !currentTrackRef.current) return
    const maxTime =
      Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : durationRef.current
    const clamped = Math.max(0, Math.min(targetSeconds, maxTime || 0))
    if (audio.readyState >= 1) {
      audio.currentTime = clamped
      pendingSeekRef.current = null
    } else {
      pendingSeekRef.current = clamped
    }
    setCurrentTime(clamped)
  }, [])

  const skipBy = useCallback(
    (deltaSeconds) => {
      const audio = audioRef.current
      if (!audio || !currentTrackRef.current) return
      seek((audio.currentTime || 0) + deltaSeconds)
    },
    [seek]
  )

  const playTrack = useCallback(
    (track, nextQueue = null, startAtSeconds = null) => {
      const audio = audioRef.current
      if (!audio || !track?.previewUrl) return

      if (Array.isArray(nextQueue)) {
        const playable = nextQueue.filter((item) => item.previewUrl)
        setQueue(playable)
        queueRef.current = playable
      }

      if (currentTrackRef.current?.trackId === track.trackId) {
        if (Number.isFinite(startAtSeconds)) {
          seek(startAtSeconds)
          if (!isPlayingRef.current) {
            audio.play().catch(() => {})
          }
          return
        }
        if (isPlayingRef.current) {
          audio.pause()
        } else {
          audio.play().catch(() => {})
        }
        return
      }

      startTrack(track, startAtSeconds)
    },
    [seek, startTrack]
  )

  const playAlbum = useCallback(
    async (collectionId) => {
      const audio = audioRef.current
      if (!audio || !collectionId) return

      if (currentTrackRef.current?.collectionId === collectionId) {
        if (isPlayingRef.current) {
          audio.pause()
        } else {
          audio.play().catch(() => {})
        }
        return
      }

      const reqId = ++latestAlbumReqRef.current
      setLoadingAlbumId(collectionId)
      try {
        const detail = await getAlbumDetail(collectionId)
        if (reqId !== latestAlbumReqRef.current) return
        const playable = (detail?.tracks || []).filter((t) => t.previewUrl)
        if (playable.length > 0) {
          setQueue(playable)
          queueRef.current = playable
          startTrack(playable[0])
        } else {
          setAudioError('Belum ada pratinjau audio yang tersedia untuk album ini.')
        }
      } catch (err) {
        if (err?.name === 'AbortError' || reqId !== latestAlbumReqRef.current) return
        setAudioError('Gagal memuat audio album.')
      } finally {
        if (reqId === latestAlbumReqRef.current) {
          setLoadingAlbumId(null)
        }
      }
    },
    [startTrack]
  )

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !currentTrackRef.current) return
    if (isPlayingRef.current) {
      audio.pause()
    } else {
      audio.play().catch(() => {})
    }
  }, [])

  const playNext = useCallback(() => {
    const list = queueRef.current
    const active = currentTrackRef.current
    const idx = list.findIndex((t) => t.trackId === active?.trackId)
    if (idx >= 0 && idx < list.length - 1) {
      startTrack(list[idx + 1])
      return true
    }
    return false
  }, [startTrack])

  const playPrev = useCallback(() => {
    const audio = audioRef.current
    if (audio && audio.currentTime > 3) {
      seek(0)
      return true
    }
    const list = queueRef.current
    const active = currentTrackRef.current
    const idx = list.findIndex((t) => t.trackId === active?.trackId)
    if (idx > 0) {
      startTrack(list[idx - 1])
      return true
    }
    return false
  }, [seek, startTrack])

  const setVolume = useCallback((nextVolume) => {
    const audio = audioRef.current
    const clamped = Math.max(0, Math.min(1, nextVolume))
    setVolumeState(clamped)
    if (audio) {
      audio.volume = clamped
      if (clamped > 0 && isMutedRef.current) {
        audio.muted = false
        setIsMuted(false)
        isMutedRef.current = false
      }
    }
  }, [])

  const toggleMute = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    const nextMuted = !isMutedRef.current
    audio.muted = nextMuted
    setIsMuted(nextMuted)
    isMutedRef.current = nextMuted
    return nextMuted
  }, [])

  const stopTrack = useCallback(() => {
    const audio = audioRef.current
    pendingSeekRef.current = null
    if (audio) {
      audio.pause()
      audio.currentTime = 0
    }
    setCurrentTrack(null)
    currentTrackRef.current = null
    setQueue([])
    queueRef.current = []
    setIsPlaying(false)
    isPlayingRef.current = false
    setIsBuffering(false)
    setCurrentTime(0)
    setDuration(0)
    durationRef.current = 0
    setAudioError(null)
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (!currentTrackRef.current) return

      const target = e.target
      if (
        target instanceof Element &&
        target.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')
      ) {
        return
      }

      if (e.code === 'Space') {
        if (
          target instanceof Element &&
          target.closest('button, a, summary, [role="button"]')
        ) {
          return
        }
        e.preventDefault()
        const wasPlaying = isPlayingRef.current
        togglePlay()
        showToast(wasPlaying ? 'Dijeda' : 'Diputar')
        return
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        skipBy(-5)
        showToast('-5 detik')
        return
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault()
        skipBy(5)
        showToast('+5 detik')
        return
      }

      const lower = e.key.toLowerCase()
      if (lower === 'm' && !e.shiftKey) {
        e.preventDefault()
        const nextMuted = toggleMute()
        showToast(nextMuted ? 'Suara dibisukan' : 'Suara dinyalakan')
        return
      }

      if (e.shiftKey && lower === 'n') {
        e.preventDefault()
        if (playNext()) {
          showToast('Lagu berikutnya')
        }
        return
      }

      if (e.shiftKey && lower === 'p') {
        e.preventDefault()
        if (playPrev()) {
          showToast('Lagu sebelumnya')
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [playNext, playPrev, showToast, skipBy, toggleMute, togglePlay])

  const currentIndex = queue.findIndex((t) => t.trackId === currentTrack?.trackId)
  const hasPrev = currentIndex > 0
  const hasNext = currentIndex >= 0 && currentIndex < queue.length - 1

  return (
    <AudioContext.Provider
      value={{
        currentTrack,
        queue,
        isPlaying,
        isBuffering,
        loadingAlbumId,
        currentTime,
        duration,
        volume,
        isMuted,
        audioError,
        hasPrev,
        hasNext,
        playTrack,
        playAlbum,
        togglePlay,
        playNext,
        playPrev,
        seek,
        skipBy,
        setVolume,
        toggleMute,
        stopTrack,
      }}
    >
      {children}
    </AudioContext.Provider>
  )
}
