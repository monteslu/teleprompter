import { useCallback, useState } from 'react'
import './FileLoader.css'

function FileLoader({ onLoad }) {
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = useCallback((file) => {
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      onLoad(e.target.result)
    }
    reader.readAsText(file)
  }, [onLoad])

  const handleFileInput = useCallback((e) => {
    handleFile(e.target.files[0])
  }, [handleFile])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }, [handleFile])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  return (
    <div
      className={`file-loader ${isDragging ? 'dragging' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <div className="file-loader-content">
        <h1>Prompter</h1>
        <p>Load a file to begin</p>

        <div className="drop-zone">
          <p>Drag & drop a markdown or text file here</p>
          <span>or</span>
          <label className="file-input-label">
            Browse Files
            <input
              type="file"
              accept=".md,.txt,.markdown"
              onChange={handleFileInput}
            />
          </label>
        </div>
      </div>
    </div>
  )
}

export default FileLoader
