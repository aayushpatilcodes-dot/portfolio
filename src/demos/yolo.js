// YOLOv8 post-processing. Output tensor is [1, 4 + classes, anchors] in 640px letterbox space.
export const SIZE = 640

export function letterbox(w, h) {
  const scale = Math.min(SIZE / w, SIZE / h)
  return { scale, dx: (SIZE - w * scale) / 2, dy: (SIZE - h * scale) / 2 }
}

const iou = (a, b) => {
  const w = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)
  const h = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1)
  if (w <= 0 || h <= 0) return 0
  const inter = w * h
  return inter / ((a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter)
}

export function decode(data, [, rows, n], { conf, only, iouLimit = 0.7 }) {
  const found = []
  for (let i = 0; i < n; i++) {
    let cls = 0
    let score = 0
    for (let c = 0; c < rows - 4; c++) {
      const s = data[(4 + c) * n + i]
      if (s > score) { score = s; cls = c }
    }
    if (score < conf || (only !== undefined && cls !== only)) continue
    const cx = data[i], cy = data[n + i], w = data[2 * n + i], h = data[3 * n + i]
    found.push({ cls, score, x1: cx - w / 2, y1: cy - h / 2, x2: cx + w / 2, y2: cy + h / 2 })
  }
  found.sort((a, b) => b.score - a.score)
  const kept = []
  for (const f of found) if (!kept.some((k) => k.cls === f.cls && iou(k, f) > iouLimit)) kept.push(f)
  return kept
}

/** Letterbox space -> source pixels, clamped to the image. */
export function toSource(box, w, h) {
  const { scale, dx, dy } = letterbox(w, h)
  const x = (v) => Math.max(0, Math.min(w, (v - dx) / scale))
  const y = (v) => Math.max(0, Math.min(h, (v - dy) / scale))
  return { ...box, x1: x(box.x1), y1: y(box.y1), x2: x(box.x2), y2: y(box.y2) }
}

/** People per cell of a 3×3 grid, by box centre (same rule as Crowd_Detection.py). */
export function densityGrid(boxes, w, h, n = 3) {
  const grid = Array(n * n).fill(0)
  for (const b of boxes) {
    const col = Math.min(n - 1, Math.floor((b.x1 + b.x2) / 2 / (w / n)))
    const row = Math.min(n - 1, Math.floor((b.y1 + b.y2) / 2 / (h / n)))
    grid[row * n + col]++
  }
  return grid
}
