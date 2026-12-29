import * as ort from 'onnxruntime-web/wasm'
import { decode, SIZE } from './yolo'

// GitHub Pages cannot send the cross-origin isolation headers that WASM threads need.
ort.env.wasm.numThreads = 1

let session

async function download(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Model download failed (HTTP ${res.status})`)
  const total = Number(res.headers.get('content-length')) || 0
  const reader = res.body.getReader()
  const parts = []
  let got = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value)
    got += value.length
    postMessage({ type: 'progress', got, total })
  }
  const out = new Uint8Array(got)
  let at = 0
  for (const p of parts) { out.set(p, at); at += p.length }
  return out
}

onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') {
      session = await ort.InferenceSession.create(await download(data.url), { executionProviders: ['wasm'] })
      postMessage({ type: 'ready' })
      return
    }
    const { rgba, options, id } = data
    const n = SIZE * SIZE
    const input = new Float32Array(3 * n)
    for (let i = 0; i < n; i++) {
      input[i] = rgba[4 * i] / 255
      input[n + i] = rgba[4 * i + 1] / 255
      input[2 * n + i] = rgba[4 * i + 2] / 255
    }
    const t = performance.now()
    const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, SIZE, SIZE]) })
    const tensor = out[session.outputNames[0]]
    postMessage({ type: 'result', id, ms: performance.now() - t, boxes: decode(tensor.data, tensor.dims, options) })
  } catch (e) {
    postMessage({ type: 'error', id: data.id, message: String(e?.message || e) })
  }
}
