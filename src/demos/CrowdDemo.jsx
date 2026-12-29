import Detector, { drawBox } from './Detector'
import { densityGrid } from './yolo'

const A = `${import.meta.env.BASE_URL}demo-assets/`
const SAMPLES = [1, 2, 3].map((n) => ({ src: `${A}sih/crowd${n}.jpg`, alt: `Sample crowd ${n}` }))
const OPTIONS = { conf: 0.4, only: 0 } // class 0 = person

function draw(g, r) {
  const grid = densityGrid(r.boxes, r.w, r.h)
  const max = Math.max(...grid, 1)
  const cw = r.w / 3, ch = r.h / 3, u = r.w / 640
  grid.forEach((n, i) => {
    const x = (i % 3) * cw, y = Math.floor(i / 3) * ch
    g.fillStyle = `rgba(47,95,240,${(0.45 * n) / max})`
    g.fillRect(x, y, cw, ch)
    g.strokeStyle = 'rgba(255,255,255,.8)'
    g.lineWidth = u
    g.strokeRect(x, y, cw, ch)
  })
  r.boxes.forEach((b) => drawBox(g, b, '', '#12151c'))
  g.font = `700 ${18 * u}px Inter, sans-serif`
  g.lineWidth = 4 * u
  g.strokeStyle = '#12151c'
  g.fillStyle = '#fff'
  grid.forEach((n, i) => {
    const x = (i % 3) * cw + 8 * u, y = Math.floor(i / 3) * ch + 22 * u
    g.strokeText(n, x, y)
    g.fillText(n, x, y)
  })
}

const ZONES = ['top left', 'top centre', 'top right', 'middle left', 'centre', 'middle right', 'bottom left', 'bottom centre', 'bottom right']

export default function CrowdDemo() {
  return (
    <Detector
      modelUrl={`${A}models/yolov8n.onnx`}
      sizeMB={6}
      samples={SAMPLES}
      options={OPTIONS}
      draw={draw}
      renderResult={(r) => {
        const grid = densityGrid(r.boxes, r.w, r.h)
        const max = Math.max(...grid)
        return (
          <>
            <h2 className="font-semibold text-ink">People detected</h2>
            <p className="mt-1 text-5xl font-semibold tracking-tight text-ink">{r.boxes.length}</p>
            <h3 className="mt-5 text-sm font-semibold text-ink">People per zone</h3>
            <div className="mt-2 grid grid-cols-3 gap-0.5">
              {grid.map((n, i) => (
                <div key={i} title={`${ZONES[i]}: ${n}`} className="grid h-14 place-items-center rounded-md border border-line font-semibold text-ink"
                  style={{ background: `rgba(47,95,240,${max ? (0.45 * n) / max : 0})` }}>
                  <span className="sr-only">{ZONES[i]}: </span>{n}
                </div>
              ))}
            </div>
            {max > 0 && <p className="mt-3 text-sm text-slate">Busiest: {ZONES.filter((_, i) => grid[i] === max).join(', ')}.</p>}
          </>
        )
      }}
    />
  )
}
