import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, Upload } from 'lucide-react'
import { letterbox, SIZE, toSource } from './yolo'

/** Runs a YOLOv8 ONNX model on sample photos, an uploaded photo or the camera. */
export default function Detector({ modelUrl, sizeMB, samples, options, draw, renderResult }) {
  const canvasRef = useRef(null)
  const videoRef = useRef(null)
  const workerRef = useRef(null)
  const pending = useRef(new Map())
  const streamRef = useRef(null)
  const runId = useRef(0) // a newer source makes older results stale
  const live = useRef(true)
  const [status, setStatus] = useState('loading')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [active, setActive] = useState(null)
  const [busy, setBusy] = useState(false)
  const [camera, setCamera] = useState(false)

  const infer = useCallback((source, w, h) => {
    const c = document.createElement('canvas')
    c.width = c.height = SIZE
    const g = c.getContext('2d', { willReadFrequently: true })
    g.fillStyle = 'rgb(114,114,114)'
    g.fillRect(0, 0, SIZE, SIZE)
    const { scale, dx, dy } = letterbox(w, h)
    g.imageSmoothingQuality = 'high'
    g.drawImage(source, dx, dy, w * scale, h * scale)
    const rgba = g.getImageData(0, 0, SIZE, SIZE).data
    const id = Math.random()
    return new Promise((resolve, reject) => {
      pending.current.set(id, { resolve, reject })
      workerRef.current.postMessage({ type: 'run', id, rgba, options }, [rgba.buffer])
    }).then((r) => ({ ...r, w, h, boxes: r.boxes.map((b) => toSource(b, w, h)) }))
  }, [options])

  const paint = useCallback((source, r) => {
    const c = canvasRef.current
    if (!c) return
    c.width = r.w
    c.height = r.h
    const g = c.getContext('2d')
    g.drawImage(source, 0, 0, r.w, r.h)
    draw(g, r)
  }, [draw])

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setCamera(false)
  }, [])

  const runImage = useCallback(async (url, key) => {
    const run = ++runId.current
    stopCamera()
    setActive(key)
    setBusy(true)
    setError('')
    try {
      const img = new Image()
      img.src = url
      await img.decode().catch(() => { throw new Error('That file could not be read as an image.') })
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight))
      const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k)
      const r = await infer(img, w, h)
      if (run !== runId.current || !live.current) return
      paint(img, r)
      setResult(r)
    } catch (e) {
      if (run === runId.current) setError(e.message)
    } finally {
      if (run === runId.current) setBusy(false)
      if (url.startsWith('blob:')) URL.revokeObjectURL(url)
    }
  }, [infer, paint, stopCamera])

  const startCamera = async () => {
    const run = ++runId.current
    setError('')
    setBusy(false)
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 960 } } })
    } catch {
      setError('The camera could not be opened. Allow camera access for this page, or use a photo.')
      return
    }
    if (run !== runId.current || !live.current) { stream.getTracks().forEach((t) => t.stop()); return }
    streamRef.current = stream
    setCamera(true)
    setActive('camera')
    const v = videoRef.current
    v.srcObject = stream
    try {
      await v.play()
      const frame = document.createElement('canvas')
      while (run === runId.current && live.current) {
        frame.width = v.videoWidth
        frame.height = v.videoHeight
        frame.getContext('2d').drawImage(v, 0, 0)
        const r = await infer(frame, frame.width, frame.height)
        if (run !== runId.current || !live.current) break
        paint(frame, r)
        setResult(r)
      }
    } catch (e) {
      if (run === runId.current) { setError(e.message); stopCamera() }
    }
  }

  useEffect(() => {
    live.current = true
    const calls = pending.current
    const worker = new Worker(new URL('./yolo.worker.js', import.meta.url), { type: 'module' })
    workerRef.current = worker
    const fail = (message) => { setStatus('failed'); setError(message) }
    worker.onerror = () => fail('The model runtime could not start in this browser.')
    worker.onmessage = ({ data }) => {
      if (data.type === 'progress') setProgress(data.got / 1e6)
      else if (data.type === 'ready') setStatus('ready')
      else {
        const call = calls.get(data.id)
        calls.delete(data.id)
        if (!call) fail(data.message)
        else if (data.type === 'error') call.reject(new Error(data.message))
        else call.resolve(data)
      }
    }
    worker.postMessage({ type: 'load', url: new URL(modelUrl, location.href).href })
    return () => {
      live.current = false
      runId.current++
      worker.terminate()
      calls.clear()
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [modelUrl])

  useEffect(() => {
    if (status === 'ready') runImage(samples[0].src, samples[0].src)
  }, [status, samples, runImage])

  const ready = status === 'ready'
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          {samples.map((s) => (
            <button key={s.src} type="button" disabled={!ready} onClick={() => runImage(s.src, s.src)} aria-pressed={active === s.src}
              className={`overflow-hidden rounded-xl border-2 disabled:opacity-50 ${active === s.src ? 'border-azure' : 'border-line'}`}>
              <img src={s.src} alt={s.alt} className="h-14 w-24 object-cover" />
            </button>
          ))}
          <label className={`btn-ghost px-4! py-2.5! text-[13px]! focus-within:outline-2 focus-within:outline-azure ${ready ? 'cursor-pointer' : 'pointer-events-none opacity-50'}`}>
            <Upload size={15} /> Your photo
            <input type="file" accept="image/*" className="sr-only" disabled={!ready}
              onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) runImage(URL.createObjectURL(f), 'upload') }} />
          </label>
          <button type="button" disabled={!ready} className="btn-ghost px-4! py-2.5! text-[13px]! disabled:opacity-50"
            onClick={() => { if (camera) { runId.current++; stopCamera() } else startCamera() }}>
            {camera ? <><CameraOff size={15} /> Stop camera</> : <><Camera size={15} /> Use camera</>}
          </button>
        </div>
        <div className="card relative overflow-hidden rounded-2xl!">
          <canvas ref={canvasRef} width="1280" height="720" role="img" aria-label="Image with detections drawn on it" className="block h-auto w-full bg-mist" />
          <video ref={videoRef} muted playsInline className="hidden" />
          {(status === 'loading' || busy) && (
            <div role="status" className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-medium text-ink">
              {status === 'loading' ? `Downloading the model… ${progress.toFixed(0)} of ${sizeMB} MB` : 'Detecting…'}
            </div>
          )}
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <p className="mt-3 text-[13px] text-muted">Photos and camera frames stay on your device. Inference runs in this tab{result ? ` and took ${Math.round(result.ms)} ms` : ''}.</p>
      </div>
      <aside className="card h-fit rounded-2xl! p-5" aria-live={camera ? 'off' : 'polite'}>
        {result ? renderResult(result) : <p className="text-sm text-slate">Results appear here.</p>}
      </aside>
    </div>
  )
}

export function drawBox(g, b, label, color) {
  const u = g.canvas.width / 640
  g.lineWidth = 2 * u
  g.strokeStyle = color
  g.strokeRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1)
  if (!label) return
  g.font = `600 ${13 * u}px Inter, sans-serif`
  const w = g.measureText(label).width + 10 * u
  const y = Math.max(0, b.y1 - 20 * u)
  g.fillStyle = color
  g.fillRect(b.x1, y, w, 20 * u)
  g.fillStyle = '#fff'
  g.fillText(label, b.x1 + 5 * u, y + 14.5 * u)
}
