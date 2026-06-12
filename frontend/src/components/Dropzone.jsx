import { useRef, useState } from 'react'

export default function Dropzone({ fileName, onFile }) {
  const inputRef = useRef(null)
  const [drag, setDrag] = useState(false)

  const pick = () => inputRef.current?.click()

  const handleFiles = (files) => {
    const f = files?.[0]
    if (f && f.type.startsWith('image/')) onFile(f)
  }

  return (
    <section id="secCargar">
      <div
        className={`dropzone${drag ? ' drag' : ''}`}
        onClick={(e) => { if (e.target.tagName !== 'BUTTON') pick() }}
        onDragEnter={(e) => { e.preventDefault(); setDrag(true) }}
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={(e) => { e.preventDefault(); setDrag(false) }}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files) }}
      >
        <div className="drop-icon">📂</div>
        <div className="drop-title">Arrastrá tu imagen acá</div>
        <div className="drop-sub">PNG · JPG · BMP · WEBP · hasta 20 MB</div>
        <div className="drop-name">{fileName}</div>
        <button className="drop-btn" type="button" onClick={pick}>Seleccionar archivo</button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />
    </section>
  )
}
