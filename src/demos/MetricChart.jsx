import { useState } from 'react'

const W = 320, H = 150, L = 38, RIGHT = 10, T = 12, B = 22
const month = (d) => d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' })

export default function MetricChart({ label, points, digits }) {
  const [at, setAt] = useState(null)
  const vals = points.map((p) => p.value)
  const lo = Math.min(...vals), hi = Math.max(...vals)
  const x = (i) => L + (i / (points.length - 1)) * (W - L - RIGHT)
  const y = (v) => T + (1 - (v - lo) / (hi - lo || 1)) * (H - T - B)
  const shown = at ?? points.length - 1
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const i = Math.round((((e.clientX - r.left) / r.width) * W - L) / (W - L - RIGHT) * (points.length - 1))
    setAt(Math.max(0, Math.min(points.length - 1, i)))
  }
  const key = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    setAt(Math.max(0, Math.min(points.length - 1, shown + step)))
  }
  return (
    <figure className="rounded-xl border border-line bg-white p-3">
      <figcaption className="flex items-baseline justify-between gap-2 text-[13px]">
        <span className="font-medium text-ink">{label}</span>
        <span className="text-slate"><strong className="text-ink">{points[shown].value.toFixed(digits)}</strong> {month(points[shown].date)}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full touch-pan-y" tabIndex={0} role="img"
        aria-label={`${label}, simulated, from ${vals[0].toFixed(digits)} to ${vals.at(-1).toFixed(digits)} over 12 months. Use the arrow keys to read months.`}
        onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)} onKeyDown={key} onBlur={() => setAt(null)}>
        {[lo, (lo + hi) / 2, hi].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - RIGHT} y1={y(v)} y2={y(v)} stroke="var(--color-line)" />
            <text x={L - 6} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="var(--color-muted)">{v.toFixed(digits)}</text>
          </g>
        ))}
        <text x={L} y={H - 5} fontSize="10" fill="var(--color-muted)">{month(points[0].date)}</text>
        <text x={W - RIGHT} y={H - 5} fontSize="10" textAnchor="end" fill="var(--color-muted)">{month(points.at(-1).date)}</text>
        {at !== null && <line x1={x(at)} x2={x(at)} y1={T} y2={H - B} stroke="var(--color-silver)" />}
        <polyline points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} fill="none" stroke="var(--color-azure)" strokeWidth="2" strokeLinejoin="round" />
        <circle cx={x(shown)} cy={y(points[shown].value)} r="4" fill="var(--color-azure)" stroke="#fff" strokeWidth="2" />
      </svg>
      <details className="text-[12px] text-slate">
        <summary className="cursor-pointer">Table</summary>
        <table className="mt-1 w-full"><tbody>
          {points.map((p) => <tr key={+p.date}><th scope="row" className="text-left font-normal">{month(p.date)}</th><td className="text-right tabular-nums">{p.value.toFixed(digits)}</td></tr>)}
        </tbody></table>
      </details>
    </figure>
  )
}
