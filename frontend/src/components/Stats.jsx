import { fmtColors, fmtSize } from '../api'

function fmtPx(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}k`
  return String(n)
}

export default function Stats({ result, params, status, onDownload, onReset }) {
  const m = result?.metrics
  const d = result?.digitized
  const colorsSub =
    params.channel === 'rgb' ? `total · RGB ${params.bits}b/canal`
    : params.channel === 'gray' ? `tonos de gris · ${params.bits} bits`
    : 'blanco y negro · 1 bit'
  const red = m ? `${m.size_reduction_pct >= 0 ? '' : '+'}${Math.abs(m.size_reduction_pct).toFixed(0)}%` : '—'

  return (
    <section id="secMetricas">
      <div className="stats">
        <div className="stat">
          <div className="stat-label">Colores disponibles</div>
          <div className="stat-val c-teal">{m ? fmtColors(m.colors_available) : '—'}</div>
          <div className="stat-sub">{colorsSub}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Reducción tamaño</div>
          <div className="stat-val c-blue">{red}</div>
          <div className="stat-sub">vs. archivo original</div>
        </div>
        <div className="stat">
          <div className="stat-label">Píxeles totales</div>
          <div className="stat-val c-purple">{m ? fmtPx(m.total_pixels) : '—'}</div>
          <div className="stat-sub">{d ? `${d.width}×${d.height} px` : 'muestreado'}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Tamaño resultado</div>
          <div className="stat-val c-orange">{m ? fmtSize(m.result_size_bytes) : '—'}</div>
          <div className="stat-sub">{d ? (d.compression === 'none' ? 'sin comprimir' : d.compression.toUpperCase()) : '—'}</div>
        </div>
      </div>

      <div style={{ height: 14 }} />
      <div className="actions">
        <button className="act-btn primary" type="button" onClick={onDownload} disabled={!d}>
          ⬇ Descargar digitalizada
        </button>
        <button className="act-btn" type="button" onClick={onReset}>↺ Restaurar muestra</button>
        {status && <span className={`status ${status.type}`}>{status.text}</span>}
      </div>
    </section>
  )
}
