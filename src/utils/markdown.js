export function parseMarkdown(text) {
  const lines = text.split('\n')
  const sections = []
  let html = ''
  let linePosition = 0

  for (const line of lines) {
    const trimmed = line.trim()

    if (!trimmed) {
      html += '<br/>'
      linePosition++
      continue
    }

    // Check for headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const text = escapeHtml(headingMatch[2])
      sections.push({
        level,
        text: headingMatch[2],
        position: linePosition * 60 // Approximate pixel position
      })
      html += `<span class="heading heading-${level}">${text}</span>`
      linePosition++
      continue
    }

    // Regular text - split into sentences
    const sentences = splitIntoSentences(trimmed)
    for (const sentence of sentences) {
      html += `<span class="sentence">${escapeHtml(sentence)}</span>`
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
