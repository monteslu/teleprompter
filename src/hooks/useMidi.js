import { useState, useEffect, useCallback, useRef } from 'react'

export function useMidi(mappings, actions) {
  const [midiInputs, setMidiInputs] = useState([])
  const [learningAction, setLearningAction] = useState(null)
  const actionsRef = useRef(actions)
  const mappingsRef = useRef(mappings)
  const learningCallbackRef = useRef(null)

  useEffect(() => {
    actionsRef.current = actions
  }, [actions])

  useEffect(() => {
    mappingsRef.current = mappings
  }, [mappings])

  const handleMidiMessage = useCallback((event) => {
    const [status, data1, data2] = event.data
    const channel = status & 0x0f
    const messageType = status & 0xf0

    // Note On (0x90) or Control Change (0xB0)
    const isNoteOn = messageType === 0x90 && data2 > 0
    const isCC = messageType === 0xb0

    if (!isNoteOn && !isCC) return

    const midiEvent = {
      type: isNoteOn ? 'noteon' : 'cc',
      channel,
      note: isNoteOn ? data1 : undefined,
      cc: isCC ? data1 : undefined,
      value: data2,
      inputId: event.target.id,
      inputName: event.target.name
    }

    // Learning mode
    if (learningCallbackRef.current) {
      learningCallbackRef.current(midiEvent)
      return
    }

    // Execute mapped actions
    const currentMappings = mappingsRef.current
    const currentActions = actionsRef.current

    for (const [action, mapping] of Object.entries(currentMappings)) {
      if (matchesMapping(midiEvent, mapping)) {
        if (action === 'setSpeed' && isCC) {
          // Map CC value 0-127 to speed 1-100
          const speed = Math.round((data2 / 127) * 99) + 1
          currentActions.setSpeed(speed)
        } else if (currentActions[action]) {
          currentActions[action]()
        }
      }
    }
  }, [])

  useEffect(() => {
    if (!navigator.requestMIDIAccess) {
      console.warn('WebMIDI not supported')
      return
    }

    navigator.requestMIDIAccess()
      .then((midiAccess) => {
        const updateInputs = () => {
          const inputs = Array.from(midiAccess.inputs.values())
          setMidiInputs(inputs.map(i => ({ id: i.id, name: i.name })))

          inputs.forEach(input => {
            input.onmidimessage = handleMidiMessage
          })
        }

        updateInputs()
        midiAccess.onstatechange = updateInputs
      })
      .catch(err => {
        console.error('MIDI access failed:', err)
      })
  }, [handleMidiMessage])

  const startLearning = useCallback((action, onLearn) => {
    setLearningAction(action)
    learningCallbackRef.current = (midiEvent) => {
      const mapping = {
        type: midiEvent.type,
        channel: midiEvent.channel,
        note: midiEvent.note,
        cc: midiEvent.cc,
        inputId: midiEvent.inputId,
        inputName: midiEvent.inputName
      }
      onLearn(action, mapping)
      setLearningAction(null)
      learningCallbackRef.current = null
    }
  }, [])

  const cancelLearning = useCallback(() => {
    setLearningAction(null)
    learningCallbackRef.current = null
  }, [])

  return {
    midiInputs,
    learningAction,
    startLearning,
    cancelLearning
  }
}

function matchesMapping(event, mapping) {
  if (event.type !== mapping.type) return false
  if (event.channel !== mapping.channel) return false

  if (event.type === 'noteon') {
    return event.note === mapping.note
  } else if (event.type === 'cc') {
    return event.cc === mapping.cc
  }

  return false
}
