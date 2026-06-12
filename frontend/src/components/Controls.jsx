import { colorCount, fmtColors } from '../api'

const RES = [
  { v: 100, label: '100×100' },
  { v: 500, label: '500×500' },
  { v: 1000, label: '1000×1000' },
  { v: 0, label: 'Original' },
]
const COMP = [
  { v: 'none', label: 'Sin comprimir' },
  { v: 'jpeg', label: 'JPEG' },
  { v: 'png', label: 'PNG' },
  { v: 'webp', label: 'WebP' },
]
const CHAN = [
  { v: 'rgb', label: 'RGB' },
  { v: 'gray', label: 'Escala grises' },
  { v: 'bw', label: 'B/N' },
]

export default function Controls({ params, onChange }) {
  const set = (patch) => onChange({ ...params, ...patch })
  const bwDisabled = params.channel === 'bw'
  const pct = ((params.bits - 1) / (8 - 1)) * 100
  const fill = `linear-gradient(to right,#10b981 ${pct}%,#2a2a3a ${pct}%)`

  return (
    <section id="secParams">
      <div className="controls-row">
        <div className="ctrl-card">
          <div className="ctrl-label">Resolución (muestreo)</div>
          <div className="res-btns">
            {RES.map((r) => (
              <button
                key={r.v}
                type="button"
                className={`res-btn${params.resolution === r.v ? ' active' : ''}`}
                onClick={() => set({ resolution: r.v })}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ctrl-card">
          <div className="ctrl-label">Profundidad de color</div>
          <div className="range-header">
            <span className="range-val">{params.bits}</span>
            <span className="range-unit">bits / canal</span>
          </div>
          <input
            type="range" min="1" max="8" value={params.bits}
            disabled={bwDisabled}
            style={{ background: fill }}
            onChange={(e) => set({ bits: Number(e.target.value) })}
          />
          <div className="range-foot">
            <span className="muted">1 bit</span>
            <span className="accent">{fmtColors(colorCount(params.channel, params.bits))} colores</span>
            <span className="muted">8 bits</span>
          </div>
        </div>

        <div className="ctrl-card">
          <div className="ctrl-label">Compresión</div>
          <div className="comp-row">
            {COMP.map((c) => (
              <button
                key={c.v}
                type="button"
                className={`comp-btn${params.compression === c.v ? ' active' : ''}`}
                onClick={() => set({ compression: c.v })}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div style={{ height: 12 }} />
          <div className="ctrl-label">Canal de color</div>
          <div className="comp-row">
            {CHAN.map((c) => (
              <button
                key={c.v}
                type="button"
                className={`comp-btn chan${params.channel === c.v ? ' active' : ''}`}
                onClick={() => set({ channel: c.v })}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
