export default function Compare({ result }) {
  const o = result?.original
  const d = result?.digitized
  return (
    <section id="secComparar">
      <div className="compare">
        <div className="img-card">
          <div className="img-header">
            <span className="img-title">Original</span>
            <span className="img-pill pill-teal">
              {o ? `${o.width}×${o.height} · 24 bits` : '—'}
            </span>
          </div>
          <div className="img-body">
            {o ? <img src={o.preview} alt="Imagen original" /> : <span className="img-empty">cargando…</span>}
          </div>
        </div>

        <div className="img-card">
          <div className="img-header">
            <span className="img-title">Digitalizada</span>
            <span className="img-pill pill-orange">
              {d ? `${d.width}×${d.height} · ${d.bits_per_pixel} bits` : '—'}
            </span>
          </div>
          <div className="img-body">
            {d ? <img className="pixelated" src={d.preview} alt="Imagen digitalizada" /> : <span className="img-empty">cargando…</span>}
          </div>
        </div>
      </div>
    </section>
  )
}
