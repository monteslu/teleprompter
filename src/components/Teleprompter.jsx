import { useEffect, useRef, useMemo, useCallback } from 'react'
import { parseMarkdown } from '../utils/markdown.js'
import './Teleprompter.css'

function Teleprompter({
  content,
  isPlaying,
  speed,
  fontSize,
  maxWidth,
  textAlign,
  flipH,
  flipV,
  eyeLine,
  eyeLinePosition,
  scrollPosition,
  onScrollPositionChange,
  onSectionsChange,
  onMaxScrollChange,
  voiceMode
}) {
  const containerRef = useRef(null)
  const contentRef = useRef(null)
  const animationRef = useRef(null)
  const lastTimeRef = useRef(null)
  const speedRef = useRef(speed)
  const isAnimatingRef = useRef(false)

  // Keep refs in sync
  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  const { html, sections } = useMemo(() => parseMarkdown(content), [content])

  useEffect(() => {
    onSectionsChange(sections)
  }, [sections, onSectionsChange])

  // Report max scroll height when content changes or container resizes
  useEffect(() => {
    const reportMaxScroll = () => {
      if (containerRef.current && onMaxScrollChange) {
        const maxScroll = containerRef.current.scrollHeight - containerRef.current.clientHeight
        onMaxScrollChange(Math.max(0, maxScroll))
      }
    }

    const timeoutId = setTimeout(reportMaxScroll, 100)

    const resizeObserver = new ResizeObserver(reportMaxScroll)
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    return () => {
      clearTimeout(timeoutId)
      resizeObserver.disconnect()
    }
  }, [html, onMaxScrollChange])

  // Only apply external scroll position changes when not animating
  useEffect(() => {
    if (containerRef.current && !isAnimatingRef.current) {
      if (scrollPosition === Infinity) {
        containerRef.current.scrollTop = containerRef.current.scrollHeight
      } else {
        containerRef.current.scrollTop = scrollPosition
      }
    }
  }, [scrollPosition])

  useEffect(() => {
    if (!isPlaying) {
      isAnimatingRef.current = false
      if (containerRef.current) {
        onScrollPositionChange(containerRef.current.scrollTop)
      }
      return
    }

    isAnimatingRef.current = true
    lastTimeRef.current = null

    const animate = (timestamp) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = timestamp
      }

      const delta = timestamp - lastTimeRef.current
      lastTimeRef.current = timestamp

      if (containerRef.current) {
        const pixelsPerSecond = speedRef.current * 1.6
        const scrollAmount = (pixelsPerSecond * delta) / 1000
        containerRef.current.scrollTop += scrollAmount
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isPlaying, onScrollPositionChange])

  const handleScroll = useCallback(() => {
    if (!isPlaying && containerRef.current) {
      onScrollPositionChange(containerRef.current.scrollTop)
    }
  }, [isPlaying, onScrollPositionChange])

  const contentStyle = {
    fontSize: `${fontSize}rem`,
    maxWidth: `${maxWidth}%`,
    margin: '0 auto',
    textAlign
  }

  const transforms = []
  if (flipH) transforms.push('scaleX(-1)')
  if (flipV) transforms.push('scaleY(-1)')
  const containerStyle = transforms.length > 0 ? { transform: transforms.join(' ') } : {}

  return (
    <div className={`teleprompter-wrapper ${voiceMode ? 'voice-mode' : ''}`}>
      {eyeLine && (
        <div
          className="eye-line"
          style={{ top: `${eyeLinePosition}%` }}
        />
      )}
      <div className="teleprompter" ref={containerRef} onScroll={handleScroll} style={containerStyle}>
        <div className="teleprompter-spacer" />
        <div
          className="teleprompter-content"
          ref={contentRef}
          style={contentStyle}
          dangerouslySetInnerHTML={{ __html: html }}
        />
        <div className="teleprompter-spacer" />
      </div>
    </div>
  )
}

export default Teleprompter
