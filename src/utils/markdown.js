export function parseMarkdown(text) {
  const lines = text.split('\n')
  const sections = []
  let html = ''
  let linePosition = 0

  for (const line of lines) {
    const trimmed = line.trim()

    if (!trimmed) {
      html += '<span class="blank-line"></span>'
      linePosition++
      continue
    }

    // Check for headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const text = formatInlineStyles(escapeHtml(headingMatch[2]))
      sections.push({
        level,
        text: headingMatch[2],
        position: linePosition * 60 // Approximate pixel position
      })
      html += `<span class="heading heading-${level}">${text}</span>`
      linePosition++
      continue
    }

    // Check for list items (-, *, or 1.)
    const listMatch = trimmed.match(/^([-*]|\d+\.)\s+(.+)$/)
    if (listMatch) {
      const text = formatInlineStyles(escapeHtml(listMatch[2]))
      html += `<span class="sentence list-item">• ${text}</span>`
      linePosition++
      continue
    }

    // Regular text - split into sentences
    const sentences = splitIntoSentences(trimmed)
    for (const sentence of sentences) {
      html += `<span class="sentence">${formatInlineStyles(escapeHtml(sentence))}</span>`
      linePosition++
    }
  }

  return { html, sections }
}

function splitIntoSentences(text) {
  // Split on sentence-ending punctuation, keeping the punctuation
  // Handle common abbreviations to avoid false splits
  const abbrevPattern = /\b(Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc|e\.g|i\.e)\./gi

  // Temporarily replace abbreviations
  let processed = text
  const abbrevs = []
  processed = processed.replace(abbrevPattern, (match) => {
    abbrevs.push(match)
    return `__ABBREV${abbrevs.length - 1}__`
  })

  // Split on sentence endings
  const parts = processed.split(/(?<=[.!?])\s+/)

  // Restore abbreviations and filter empty
  return parts
    .map(part => {
      let restored = part
      abbrevs.forEach((abbrev, i) => {
        restored = restored.replace(`__ABBREV${i}__`, abbrev)
      })
      return restored.trim()
    })
    .filter(s => s.length > 0)
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatInlineStyles(text) {
  // Bold: **text** or __text__
  let result = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  result = result.replace(/__(.+?)__/g, '<strong>$1</strong>')

  // Italic: *text* or _text_ (but not inside words for underscore)
  result = result.replace(/\*(.+?)\*/g, '<em>$1</em>')
  result = result.replace(/(?<!\w)_(.+?)_(?!\w)/g, '<em>$1</em>')

  return result
}
