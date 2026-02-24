import { useState, useEffect, useRef, useCallback } from 'react'

export function useVoiceControl({
  enabled,
  sensitivity = 50
}) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)

  // Check for browser support
  useEffect(() => {
    setIsSupported(!!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia))
  }, [])

  const stop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    setIsListening(false)
    setIsSpeaking(false)
  }, [])

  const start = useCallback(async () => {
    if (!isSupported || !enabled) return

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      audioContextRef.current = audioContext

      const source = audioContext.createMediaStreamSource(stream)
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      analyser.smoothingTimeConstant = 0.5
      source.connect(analyser)
      analyserRef.current = analyser

      setIsListening(true)

      const dataArray = new Uint8Array(analyser.frequencyBinCount)
      const sampleRate = audioContext.sampleRate
      const binCount = analyser.frequencyBinCount
      const binWidth = sampleRate / (binCount * 2) // Hz per bin

      // Human speech frequencies: ~85-3400 Hz (fundamentals + harmonics)
      const minBin = Math.floor(85 / binWidth)
      const maxBin = Math.min(binCount - 1, Math.ceil(3400 / binWidth))

      // Threshold based on sensitivity (higher sensitivity = lower threshold)
      const threshold = 50 - (sensitivity * 0.4)

      const checkAudio = () => {
        if (!analyserRef.current) return

        analyser.getByteFrequencyData(dataArray)

        // Average only the speech frequency bins
        let sum = 0
        for (let i = minBin; i <= maxBin; i++) {
          sum += dataArray[i]
        }
        const average = sum / (maxBin - minBin + 1)

        setIsSpeaking(average > threshold)

        rafRef.current = requestAnimationFrame(checkAudio)
      }

      checkAudio()
    } catch (e) {
      console.error('Failed to start audio detection:', e)
      stop()
    }
  }, [isSupported, enabled, sensitivity, stop])

  // Start/stop based on enabled prop
  useEffect(() => {
    if (enabled && isSupported) {
      start()
    } else {
      stop()
    }

    return () => stop()
  }, [enabled, isSupported, start, stop])

  return {
    isSupported,
    isListening,
    isSpeaking
  }
}
