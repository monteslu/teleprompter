import { useState, useCallback, useEffect } from 'react'

const STORAGE_KEY = 'prompter-settings'

const defaultSettings = {
  midiMappings: {},
  speed: 50,
  fontSize: 2.5,
  maxWidth: 80,
  textAlign: 'center',
  flipH: false,
  flipV: false,
  eyeLine: true,
  eyeLinePosition: 50,
  voiceSensitivity: 70
}

export function useStorage() {
  const [midiMappings, setMidiMappings] = useState(defaultSettings.midiMappings)
  const [speed, setSpeed] = useState(defaultSettings.speed)
  const [fontSize, setFontSize] = useState(defaultSettings.fontSize)
  const [maxWidth, setMaxWidth] = useState(defaultSettings.maxWidth)
  const [textAlign, setTextAlign] = useState(defaultSettings.textAlign)
  const [flipH, setFlipH] = useState(defaultSettings.flipH)
  const [flipV, setFlipV] = useState(defaultSettings.flipV)
  const [eyeLine, setEyeLine] = useState(defaultSettings.eyeLine)
  const [eyeLinePosition, setEyeLinePosition] = useState(defaultSettings.eyeLinePosition)
  const [voiceSensitivity, setVoiceSensitivity] = useState(defaultSettings.voiceSensitivity)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        setMidiMappings(parsed.midiMappings || defaultSettings.midiMappings)
        setSpeed(parsed.speed ?? defaultSettings.speed)
        setFontSize(parsed.fontSize ?? defaultSettings.fontSize)
        setMaxWidth(parsed.maxWidth ?? defaultSettings.maxWidth)
        setTextAlign(parsed.textAlign ?? defaultSettings.textAlign)
        setFlipH(parsed.flipH ?? defaultSettings.flipH)
        setFlipV(parsed.flipV ?? defaultSettings.flipV)
        setEyeLine(parsed.eyeLine ?? defaultSettings.eyeLine)
        setEyeLinePosition(parsed.eyeLinePosition ?? defaultSettings.eyeLinePosition)
        setVoiceSensitivity(parsed.voiceSensitivity ?? defaultSettings.voiceSensitivity)
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    setLoaded(true)
  }, [])

  const saveSettings = useCallback((settings) => {
    try {
      const current = localStorage.getItem(STORAGE_KEY)
      const parsed = current ? JSON.parse(current) : defaultSettings
      const merged = { ...parsed, ...settings }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
    } catch (e) {
      console.error('Failed to save settings:', e)
    }
  }, [])

  return {
    midiMappings,
    setMidiMappings,
    speed,
    setSpeed,
    fontSize,
    setFontSize,
    maxWidth,
    setMaxWidth,
    textAlign,
    setTextAlign,
    flipH,
    setFlipH,
    flipV,
    setFlipV,
    eyeLine,
    setEyeLine,
    eyeLinePosition,
    setEyeLinePosition,
    voiceSensitivity,
    setVoiceSensitivity,
    saveSettings,
    loaded
  }
}
