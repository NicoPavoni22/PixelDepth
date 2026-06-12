import { useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import Tabs from './components/Tabs'
import Dropzone from './components/Dropzone'
import Controls from './components/Controls'
import Compare from './components/Compare'
import Stats from './components/Stats'
import { makeSample, processImage } from './api'

const DEFAULT_PARAMS = {
  resolution: 500,
  bits: 8,
  channel: 'rgb',
  compression: 'none',
  quality: 85,
}

export default function App() {
  const [file, setFile] = useState(null)
  const [fileName, setFileName] = useState('Generando imagen de muestra…')
  const [params, setParams] = useState(DEFAULT_PARAMS)
  const [result, setResult] = useState(null)
  const [status, setStatus] = useState(null)
  const abortRef = useRef(null)
  const timerRef = useRef(null)

  // Carga inicial: imagen de muestra para que funcione sin subir nada.
  useEffect(() => {
    makeSample().then((f) => {
      setFile(f)
      setFileName('Imagen de muestra cargada — probá los controles ↓')
    })
  }, [])

  const setFileFromUpload = (f) => {
    setFile(f)
    const kb = (f.size / 1024).toFixed(0)
    setFileName(`${f.name} · ${kb} KB`)
  }

  const reset = () => {
    makeSample().then((f) => {
      setFile(f)
      setFileName('Imagen de muestra cargada — probá los controles ↓')
    })
  }

  // Procesamiento (debounced) ante cambios de imagen o parámetros.
  useEffect(() => {
    if (!file) return
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      abortRef.current?.abort()
      const ctrl = new AbortController()
      abortRef.current = ctrl
      setStatus({ type: 'loading', text: 'procesando…' })
      processImage(file, params, ctrl.signal)
        .then((data) => {
          setResult(data)
          setStatus({ type: 'ok', text: 'listo' })
        })
        .catch((err) => {
          if (err.name === 'AbortError') return
          setStatus({ type: 'error', text: `⚠ ${err.message} — ¿está el backend en marcha?` })
        })
    }, 220)
    return () => clearTimeout(timerRef.current)
  }, [file, params])

  const download = () => {
    if (!result?.digitized?.preview) return
    const a = document.createElement('a')
    a.href = result.digitized.preview
    const { width, height, bits_per_pixel } = result.digitized
    a.download = `pixeldepth_${width}x${height}_${bits_per_pixel}bit.png`
    a.click()
  }

  return (
    <div className="app">
      <Header />
      <Tabs />
      <div className="content">
        <Dropzone fileName={fileName} onFile={setFileFromUpload} />
        <Controls params={params} onChange={setParams} />
        <Compare result={result} />
        <Stats
          result={result}
          params={params}
          status={status}
          onDownload={download}
          onReset={reset}
        />
      </div>
    </div>
  )
}
