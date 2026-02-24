# Prompter

A web-based teleprompter application with MIDI control support. Load markdown files and scroll through them at adjustable speeds, with support for beam-splitter mirror setups via horizontal/vertical flip.

## Features

- **Markdown support** - Load `.md` files with heading-based section navigation
- **Sentence-per-line** - Automatically splits paragraphs into sentences for easier reading
- **Colored headings** - Visual section markers (red/yellow/blue/green for h1-h4) without affecting scroll speed
- **Adjustable scroll speed** - Control via on-screen slider or MIDI
- **MIDI control** - Map any MIDI buttons/knobs to play/pause, navigation, and speed
- **Mirror/flip modes** - Horizontal and vertical flip for beam-splitter teleprompter setups
- **Customizable display** - Font size, max width, text alignment
- **Settings persist** - All preferences saved to localStorage

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173 in Chrome or Edge (WebMIDI requires these browsers).

## Usage

1. **Load a file** - Drag and drop a markdown file or click to browse
2. **Control playback** - Use on-screen buttons or mapped MIDI controls
3. **Configure MIDI** - Open Settings, click "Learn" next to an action, then press your MIDI button/knob
4. **Adjust display** - Settings panel shows live preview on the right while you adjust

### Keyboard Shortcuts

- `Escape` - Close settings dialog

### MIDI Actions

| Action | Description |
|--------|-------------|
| Play/Pause | Toggle scrolling |
| Jump to Start | Return to beginning |
| Jump to End | Skip to end |
| Previous Section | Jump to previous heading |
| Next Section | Jump to next heading |
| Speed Control | Map a knob/fader (CC) to control scroll speed |

## Architecture

```
src/
├── main.jsx                 # React entry point
├── App.jsx                  # Main application state and layout
├── App.css
├── index.css                # Global styles
├── components/
│   ├── Teleprompter.jsx     # Scrolling text display with auto-scroll engine
│   ├── Teleprompter.css
│   ├── FileLoader.jsx       # Drag-drop and file picker UI
│   ├── FileLoader.css
│   ├── Settings.jsx         # Settings panel with MIDI mapper
│   └── Settings.css
├── hooks/
│   ├── useMidi.js           # WebMIDI integration and learn mode
│   └── useStorage.js        # localStorage persistence
└── utils/
    └── markdown.js          # Markdown parsing and sentence splitting
```

### Key Components

**App.jsx** - Root component managing application state:
- File content and scroll position
- Playback state (playing/paused, speed)
- Display settings (font size, width, alignment, flip)
- MIDI mappings
- Coordinates between Settings panel and Teleprompter preview

**Teleprompter.jsx** - The main display:
- Renders parsed markdown with colored headings
- `requestAnimationFrame` loop for smooth scrolling
- Applies CSS transforms for flip modes
- Reports section positions for MIDI navigation

**useMidi.js** - WebMIDI hook:
- Enumerates available MIDI inputs
- Handles Note On and Control Change messages
- Learn mode: captures next MIDI event and maps to action
- Executes mapped actions when MIDI events match

**useStorage.js** - Persistence hook:
- Loads settings from localStorage on mount
- Provides save function that merges updates
- Manages all persisted state (MIDI mappings, display settings)

**markdown.js** - Text processing:
- Parses markdown headings (h1-h4) with level detection
- Splits paragraphs into sentences (handles abbreviations like Dr., Mr., etc.)
- Returns HTML string and section position data for navigation

### Data Flow

```
File Load → parseMarkdown() → Teleprompter renders HTML
                           ↓
                    sections[] → App tracks for MIDI navigation

MIDI Input → useMidi matches mapping → executes action callback
                                    ↓
                             App state updates → Teleprompter re-renders

Settings change → useStorage.saveSettings() → localStorage
              ↓
         App state updates → Teleprompter applies new styles
```

## Browser Support

Requires WebMIDI API:
- Chrome (recommended)
- Edge
- Opera

Firefox and Safari do not support WebMIDI.

## License

ISC
