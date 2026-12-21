import { useContext } from 'react'
import { AudioContext } from '../context/audioContext'

export function useAudio() {
  return useContext(AudioContext)
}
