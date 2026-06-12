import { useState } from 'react'

const TABS = [
  { id: 'secCargar', label: '📁 Cargar imagen' },
  { id: 'secParams', label: '🎛 Parámetros' },
  { id: 'secComparar', label: '🔍 Comparar' },
  { id: 'secMetricas', label: '📋 Métricas' },
]

export default function Tabs() {
  const [active, setActive] = useState('secCargar')
  const go = (id) => {
    setActive(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <div className="tabs">
      {TABS.map((t) => (
        <button
          key={t.id}
          className={`tab${active === t.id ? ' active' : ''}`}
          onClick={() => go(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
