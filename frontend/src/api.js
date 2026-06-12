const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

/** Llama al backend /api/process con la imagen y los parámetros. */
export async function processImage(file, params, signal) {
  const fd = new FormData()
  fd.append('file', file, file.name || 'image.png')
  fd.append('resolution', params.resolution)
  fd.append('bits', params.bits)
  fd.append('channel', params.channel)
  fd.append('compression', params.compression)
  fd.append('quality', params.quality ?? 85)

  const res = await fetch(`${API_URL}/api/process`, {
    method: 'POST',
    body: fd,
    signal,
  })
  if (!res.ok) {
    let msg = `Error ${res.status}`
    try { const j = await res.json(); msg = j.detail || msg } catch { /* noop */ }
    throw new Error(msg)
  }
  return res.json()
}

/** Formatea bytes a B / KB / MB. */
export function fmtSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** Formatea cantidad de colores (256 / 16.8k / 16.8M). */
export function fmtColors(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}k`
  return String(n)
}

/** Colores representables según canal y bits (para etiquetas en vivo). */
export function colorCount(channel, bits) {
  if (channel === 'bw') return 2
  const levels = 2 ** bits
  return channel === 'gray' ? levels : levels ** 3
}

/** Genera una imagen de muestra para que la app funcione sin subir nada. */
export function makeSample() {
  return new Promise((resolve) => {
    const c = document.createElement('canvas')
    c.width = 480; c.height = 300
    const x = c.getContext('2d')
    const g = x.createLinearGradient(0, 0, 480, 300)
    g.addColorStop(0, '#0d1f3a'); g.addColorStop(1, '#1a0d2e')
    x.fillStyle = g; x.fillRect(0, 0, 480, 300)
    x.globalAlpha = .85; x.fillStyle = '#3b82f6'; x.fillRect(40, 40, 150, 110)
    x.fillStyle = '#10b981'; x.fillRect(230, 30, 170, 130)
    x.globalAlpha = .8
    x.fillStyle = '#a855f7'; x.beginPath(); x.ellipse(120, 220, 90, 48, 0, 0, 7); x.fill()
    x.fillStyle = '#f59738'; x.beginPath(); x.ellipse(330, 215, 75, 42, 0, 0, 7); x.fill()
    x.globalAlpha = .7; x.fillStyle = '#34d399'; x.beginPath(); x.arc(330, 70, 38, 0, 7); x.fill()
    x.globalAlpha = 1
    const r = x.createRadialGradient(240, 150, 10, 240, 150, 260)
    r.addColorStop(0, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)')
    x.fillStyle = r; x.fillRect(0, 0, 480, 300)
    c.toBlob((b) => resolve(new File([b], 'muestra.png', { type: 'image/png' })), 'image/png')
  })
}
