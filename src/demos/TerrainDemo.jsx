import Detector, { drawBox } from './Detector'

const A = `${import.meta.env.BASE_URL}demo-assets/`
const NAMES = ['crack', 'crater', 'layered rock', 'red rocks', 'rocks'] // order of model.names in best.pt
const SAMPLES = [
  { src: `${A}iroc/test1.jpg`, alt: 'Test field photo: cracked ground' },
  { src: `${A}iroc/test2.jpg`, alt: 'Test field photo: rocks' },
  { src: `${A}iroc/test3.jpg`, alt: 'Test field photo: crater' },
]
const OPTIONS = { conf: 0.25 }
const draw = (g, r) => r.boxes.forEach((b) => drawBox(g, b, `${NAMES[b.cls]} ${b.score.toFixed(2)}`, '#2f5ff0'))

export default function TerrainDemo() {
  return (
    <Detector
      modelUrl={`${A}models/terrain-yolov8s.onnx`}
      sizeMB={22}
      samples={SAMPLES}
      options={OPTIONS}
      draw={draw}
      renderResult={(r) => (
        <>
          <h2 className="font-semibold text-ink">Detections</h2>
          {r.boxes.length === 0 && <p className="mt-2 text-sm text-slate">No terrain feature found above 25% confidence. The model only knows its five classes.</p>}
          <ul className="mt-3 space-y-2.5">
            {r.boxes.map((b, i) => (
              <li key={i} className="text-sm">
                <div className="flex justify-between"><span className="font-medium text-ink">{NAMES[b.cls]}</span><span>{(b.score * 100).toFixed(0)}%</span></div>
                <p className="font-mono text-[11.5px] text-muted">centre {Math.round((b.x1 + b.x2) / 2)}, {Math.round((b.y1 + b.y2) / 2)} px</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-line pt-4 text-[12.5px] text-slate">Classes: {NAMES.join(', ')}.</p>
        </>
      )}
    />
  )
}
