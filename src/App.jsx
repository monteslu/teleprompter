import { useState, useCallback, useEffect, useRef } from 'react'
import Teleprompter from './components/Teleprompter.jsx'
import Settings from './components/Settings.jsx'
import FileLoader from './components/FileLoader.jsx'
import { useMidi } from './hooks/useMidi.js'
import { useStorage } from './hooks/useStorage.js'
import { useVoiceControl } from './hooks/useVoiceControl.js'
import './App.css'

function App() {
  const [content, setContent] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [voiceMode, setVoiceMode] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [scrollPosition, setScrollPosition] = useState(0)
  const [sections, setSections] = useState([])
  const [isFullscreen, setIsFullscreen] = useState(false)
  const maxScrollRef = useRef(0)

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      document.documentElement.requestFullscreen()
    }
  }, [])

  const {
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
    saveSettings
  } = useStorage()

  const { isSupported: voiceSupported, isListening, isSpeaking } = useVoiceControl({
    enabled: voiceMode && !!content,
    sensitivity: voiceSensitivity
  })

  // Voice mode: speaking drives scrolling
  useEffect(() => {
    if (voiceMode && content) {
      setIsPlaying(isSpeaking)
    }
  }, [voiceMode, content, isSpeaking])

  const jumpToStart = useCallback(() => {
    setScrollPosition(0)
  }, [])

  const jumpToEnd = useCallback(() => {
    setScrollPosition(Infinity)
  }, [])

  const jumpToPosition = useCallback((ratio) => {
    if (maxScrollRef.current > 0) {
      setScrollPosition(ratio * maxScrollRef.current)
    }
  }, [])

  const nextSection = useCallback(() => {
    const current = scrollPosition
    const next = sections.find(s => s.position > current + 10)
    if (next) setScrollPosition(next.position)
  }, [scrollPosition, sections])

  const prevSection = useCallback(() => {
    const current = scrollPosition
    const prev = [...sections].reverse().find(s => s.position < current - 10)
    if (prev) setScrollPosition(prev.position)
  }, [scrollPosition, sections])

  const togglePlay = useCallback(() => {
    setIsPlaying(p => !p)
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      // Ignore if settings is open (it has its own escape handler)
      if (showSettings && e.key !== 'Escape') return

      switch (e.key) {
        case ' ':
          e.preventDefault()
          if (content) togglePlay()
          break
        case 'ArrowUp':
          e.preventDefault()
          {
            const newSpeed = Math.min(100, speed + 5)
            setSpeed(newSpeed)
            saveSettings({ speed: newSpeed })
          }
          break
        case 'ArrowDown':
          e.preventDefault()
          {
            const newSpeed = Math.max(1, speed - 5)
            setSpeed(newSpeed)
            saveSettings({ speed: newSpeed })
          }
          break
        case 'ArrowLeft':
          e.preventDefault()
          if (content) prevSection()
          break
        case 'ArrowRight':
          e.preventDefault()
          if (content) nextSection()
          break
        case 'Home':
          e.preventDefault()
          if (content) jumpToStart()
          break
        case 'End':
          e.preventDefault()
          if (content) jumpToEnd()
          break
        case 'f':
          e.preventDefault()
          toggleFullscreen()
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [content, showSettings, togglePlay, prevSection, nextSection, jumpToStart, jumpToEnd, toggleFullscreen, speed, saveSettings])

  const midiActions = {
    jumpToStart,
    jumpToEnd,
    jumpToPosition,
    nextSection,
    prevSection,
    togglePlay,
    setSpeed,
  }

  const {
    midiInputs,
    learningAction,
    startLearning,
    cancelLearning
  } = useMidi(midiMappings, midiActions)

  const handleFileLoad = useCallback((text) => {
    setContent(text)
    setScrollPosition(0)
    setIsPlaying(false)
  }, [])

  const handleSaveMapping = useCallback((action, mapping) => {
    const newMappings = { ...midiMappings, [action]: mapping }
    setMidiMappings(newMappings)
    saveSettings({ midiMappings: newMappings, speed })
  }, [midiMappings, setMidiMappings, saveSettings, speed])

  const handleClearMapping = useCallback((action) => {
    const newMappings = { ...midiMappings }
    delete newMappings[action]
    setMidiMappings(newMappings)
    saveSettings({ midiMappings: newMappings, speed })
  }, [midiMappings, setMidiMappings, saveSettings, speed])

  const previewContent = content || `# Sample Preview
This is preview text to help you see your settings.
You can use **bold text** for emphasis and *italics* for subtle stress.
## Section Two
Each sentence appears on its own line. This makes it easier to read while presenting.
Here are some key points:
- First item in a list
- Second item with **bold** words
* Asterisks work too
1. Numbered lists also work
### Subsection
Notice how headings have different colors. Red for main, yellow for sub, blue for third level.
#### Fourth Level
This is the _fourth_ heading level in green.`

  return (
    <div className="app">
      {!content && !showSettings ? (
        <FileLoader onLoad={handleFileLoad} />
      ) : (
        <div className={`teleprompter-container ${showSettings ? 'with-settings' : ''}`}>
          <Teleprompter
            content={showSettings ? previewContent : content}
            isPlaying={isPlaying}
            speed={speed}
            fontSize={fontSize}
            maxWidth={maxWidth}
            textAlign={textAlign}
            flipH={flipH}
            flipV={flipV}
            eyeLine={eyeLine}
            eyeLinePosition={eyeLinePosition}
            scrollPosition={scrollPosition}
            onScrollPositionChange={setScrollPosition}
            onSectionsChange={setSections}
            onMaxScrollChange={(max) => { maxScrollRef.current = max }}
            voiceMode={voiceMode}
          />
        </div>
      )}

      <div className="controls">
        <button onClick={() => setShowSettings(s => !s)} title="Settings">
          ⚙️
        </button>
        {content && (
          <>
            <button onClick={togglePlay} title={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? '⏸️' : '▶️'}
            </button>
            <button onClick={jumpToStart} title="Restart">
              ⏮️
            </button>
            <button onClick={() => setContent('')} title="Load New File">
              📂
            </button>
            <div className="divider" />
            <button
              onClick={() => {
                setFlipH(!flipH)
                saveSettings({ flipH: !flipH })
              }}
              className={flipH ? 'active' : ''}
              title="Flip Horizontal (Mirror)"
            >
              ↔️
            </button>
            <button
              onClick={() => {
                setFlipV(!flipV)
                saveSettings({ flipV: !flipV })
              }}
              className={flipV ? 'active' : ''}
              title="Flip Vertical"
            >
              ↕️
            </button>
            <div className="divider" />
            <input
              type="range"
              min="1"
              max="100"
              value={speed}
              onChange={(e) => {
                const val = Number(e.target.value)
                setSpeed(val)
                saveSettings({ speed: val })
              }}
              title="Scroll Speed"
            />
            <span>{speed}%</span>
            <div className="divider" />
            <button onClick={toggleFullscreen} title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
              {isFullscreen ? '⛶' : '⛶'}
            </button>
            {voiceSupported && (
              <>
                <div className="divider" />
                <button
                  onClick={() => setVoiceMode(!voiceMode)}
                  className={voiceMode ? (isSpeaking ? 'active speaking' : 'active') : ''}
                  title={voiceMode ? 'Disable Voice Control' : 'Enable Voice Control'}
                >
                  🎤
                </button>
              </>
            )}
          </>
        )}
      </div>

      {showSettings && (
        <Settings
          midiInputs={midiInputs}
          midiMappings={midiMappings}
          learningAction={learningAction}
          onStartLearning={startLearning}
          onCancelLearning={cancelLearning}
          onSaveMapping={handleSaveMapping}
          onClearMapping={handleClearMapping}
          fontSize={fontSize}
          onFontSizeChange={(val) => {
            setFontSize(val)
            saveSettings({ fontSize: val })
          }}
          maxWidth={maxWidth}
          onMaxWidthChange={(val) => {
            setMaxWidth(val)
            saveSettings({ maxWidth: val })
          }}
          textAlign={textAlign}
          onTextAlignChange={(val) => {
            setTextAlign(val)
            saveSettings({ textAlign: val })
          }}
          eyeLine={eyeLine}
          onEyeLineChange={(val) => {
            setEyeLine(val)
            saveSettings({ eyeLine: val })
          }}
          eyeLinePosition={eyeLinePosition}
          onEyeLinePositionChange={(val) => {
            setEyeLinePosition(val)
            saveSettings({ eyeLinePosition: val })
          }}
          voiceSensitivity={voiceSensitivity}
          onVoiceSensitivityChange={(val) => {
            setVoiceSensitivity(val)
            saveSettings({ voiceSensitivity: val })
          }}
          voiceSupported={voiceSupported}
          onClose={() => setShowSettings(false)}
        />
      )}

      <a
        href="https://github.com/monteslu/teleprompter"
        target="_blank"
        rel="noopener noreferrer"
        className="github-link"
      >
        monteslu/teleprompter
      </a>
    </div>
  )
}

export default App
