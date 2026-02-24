import { useEffect } from 'react'
import './Settings.css'

const ACTIONS = [
  { id: 'togglePlay', label: 'Play/Pause', type: 'button' },
  { id: 'jumpToStart', label: 'Jump to Start', type: 'button' },
  { id: 'jumpToEnd', label: 'Jump to End', type: 'button' },
  { id: 'prevSection', label: 'Previous Section', type: 'button' },
  { id: 'nextSection', label: 'Next Section', type: 'button' },
  { id: 'setSpeed', label: 'Speed Control', type: 'dial' },
  { id: 'jumpToPosition', label: 'Position Control', type: 'dial' },
]

function Settings({
  midiInputs,
  midiMappings,
  learningAction,
  onStartLearning,
  onCancelLearning,
  onSaveMapping,
  onClearMapping,
  fontSize,
  onFontSizeChange,
  maxWidth,
  onMaxWidthChange,
  textAlign,
  onTextAlignChange,
  eyeLine,
  onEyeLineChange,
  eyeLinePosition,
  onEyeLinePositionChange,
  voiceSensitivity,
  onVoiceSensitivityChange,
  voiceSupported,
  onClose
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleLearnClick = (actionId) => {
    if (learningAction === actionId) {
      onCancelLearning()
    } else {
      onStartLearning(actionId, onSaveMapping)
    }
  }

  return (
    <div className="settings-overlay">
      <div className="settings-panel">
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="settings-section">
          <h3>Display</h3>
          <div className="setting-row">
            <label>Font Size</label>
            <input
              type="range"
              min="1"
              max="6"
              step="0.25"
              value={fontSize}
              onChange={(e) => onFontSizeChange(Number(e.target.value))}
            />
            <span>{fontSize}rem</span>
          </div>
          <div className="setting-row">
            <label>Max Width</label>
            <input
              type="range"
              min="30"
              max="100"
              step="5"
              value={maxWidth}
              onChange={(e) => onMaxWidthChange(Number(e.target.value))}
            />
            <span>{maxWidth}%</span>
          </div>
          <div className="setting-row">
            <label>Text Align</label>
            <div className="toggle-group">
              <button
                className={`toggle-btn ${textAlign === 'left' ? 'active' : ''}`}
                onClick={() => onTextAlignChange('left')}
              >
                Left
              </button>
              <button
                className={`toggle-btn ${textAlign === 'center' ? 'active' : ''}`}
                onClick={() => onTextAlignChange('center')}
              >
                Center
              </button>
            </div>
          </div>
          <div className="setting-row">
            <label>Eye Line</label>
            <div className="toggle-group">
              <button
                className={`toggle-btn ${eyeLine ? 'active' : ''}`}
                onClick={() => onEyeLineChange(!eyeLine)}
              >
                {eyeLine ? 'On' : 'Off'}
              </button>
            </div>
            {eyeLine && (
              <>
                <input
                  type="range"
                  min="10"
                  max="90"
                  step="5"
                  value={eyeLinePosition}
                  onChange={(e) => onEyeLinePositionChange(Number(e.target.value))}
                />
                <span>{eyeLinePosition}%</span>
              </>
            )}
          </div>
        </div>

        <div className="settings-section">
          <h3>Voice Control</h3>
          {!voiceSupported ? (
            <p className="no-devices">Voice control not supported in this browser</p>
          ) : (
            <>
              <p className="hint">Voice mode scrolls while you speak and pauses when you stop. Sensitivity adjusts pause detection.</p>
              <div className="setting-row">
                <label>Sensitivity</label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={voiceSensitivity}
                  onChange={(e) => onVoiceSensitivityChange(Number(e.target.value))}
                />
                <span>{voiceSensitivity}%</span>
              </div>
            </>
          )}
        </div>

        <div className="settings-section">
          <h3>Connected MIDI Devices</h3>
          {midiInputs.length === 0 ? (
            <p className="no-devices">No MIDI devices detected</p>
          ) : (
            <ul className="device-list">
              {midiInputs.map(input => (
                <li key={input.id}>{input.name}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="settings-section">
          <h3>MIDI Mappings</h3>
          <p className="hint">Click "Learn" then press a MIDI button/dial to assign</p>

          <div className="mappings-list">
            {ACTIONS.map(action => {
              const mapping = midiMappings[action.id]
              const isLearning = learningAction === action.id

              return (
                <div key={action.id} className="mapping-row">
                  <div className="mapping-info">
                    <span className="mapping-label">{action.label}</span>
                    <span className="mapping-type">({action.type})</span>
                  </div>

                  <div className="mapping-value">
                    {mapping ? (
                      <span className="mapping-assigned">
                        {formatMapping(mapping)}
                      </span>
                    ) : (
                      <span className="mapping-unassigned">Not assigned</span>
                    )}
                  </div>

                  <div className="mapping-actions">
                    <button
                      className={`learn-btn ${isLearning ? 'learning' : ''}`}
                      onClick={() => handleLearnClick(action.id)}
                    >
                      {isLearning ? 'Cancel' : 'Learn'}
                    </button>
                    {mapping && (
                      <button
                        className="clear-btn"
                        onClick={() => onClearMapping(action.id)}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function formatMapping(mapping) {
  if (mapping.type === 'noteon') {
    return `Note ${mapping.note} (Ch ${mapping.channel + 1})`
  } else if (mapping.type === 'cc') {
    return `CC ${mapping.cc} (Ch ${mapping.channel + 1})`
  }
  return 'Unknown'
}

export default Settings
