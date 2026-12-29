// Port of darukaa-earth's backend/app/geo.py and the mock metric series in routers/sites.py.
// Points are [lat, lng].
const R = 6371000
const rad = (d) => (d * Math.PI) / 180

export function areaHectares(points) {
  const lat0 = rad(points.reduce((a, p) => a + p[0], 0) / points.length)
  const lng0 = points[0][1]
  const xy = points.map(([lat, lng]) => [rad(lng - lng0) * Math.cos(lat0) * R, rad(lat) * R - lat0 * R])
  let sum = 0
  xy.forEach(([x, y], i) => { const [x2, y2] = xy[(i + 1) % xy.length]; sum += x * y2 - x2 * y })
  return Math.abs(sum / 2) / 10000
}

/** True when no two non-adjacent edges cross. */
export function isSimple(p) {
  const n = p.length
  const side = (a, b, c) => Math.sign((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]))
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue
    const [a, b, c, d] = [p[i], p[i + 1], p[j], p[(j + 1) % n]]
    if (side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)) return false
  }
  return true
}

export const METRICS = [
  { key: 'ndvi', label: 'NDVI (vegetation index)', base: 0.55, amp: 0.08, trend: 0.01, digits: 2 },
  { key: 'carbon', label: 'Carbon stock (tCO₂e)', base: 120, amp: 8, trend: 6, digits: 0 },
  { key: 'bio', label: 'Biodiversity index', base: 0.62, amp: 0.05, trend: 0.015, digits: 2 },
  { key: 'canopy', label: 'Canopy cover (%)', base: 48, amp: 4, trend: 1.2, digits: 1 },
]

/** Simulated monthly series, always the same for a given site. */
export function series(siteId, m, created, months = 12) {
  let seed = 2166136261
  for (const ch of siteId) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0
  const d = new Date(created)
  return Array.from({ length: months }, (_, i) => ({
    date: new Date(d.getFullYear(), d.getMonth() - months + i, 1),
    value: m.base + m.amp * Math.sin(rad((seed % 360) + i * 30)) + m.trend * i,
  }))
}
