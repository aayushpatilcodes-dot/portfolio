import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPinned, Plus, Trash2 } from 'lucide-react'
import { areaHectares, isSimple, METRICS, series } from './geo'
import MetricChart from './MetricChart'
import { newId, useStored } from './storage'

const TYPES = ['mixed', 'carbon', 'biodiversity']
// The two sites from the project's own seed data (backend/app/seed.py).
const box = (s, w, n, e) => [[s, w], [s, e], [n, e], [n, w]]
const seed = () => {
  const created = Date.now()
  return {
    projects: [{ id: 'rajaji', name: 'Rajaji Reforestation Initiative', type: 'mixed' }],
    sites: [
      { id: 'plot-a', projectId: 'rajaji', name: 'Rajaji Buffer Plot A', points: box(30.0668, 78.0322, 30.073, 78.041), created },
      { id: 'plot-b', projectId: 'rajaji', name: 'Rajaji Buffer Plot B', points: box(30.06, 78.045, 30.066, 78.054), created },
    ],
  }
}
const valid = (s) => Array.isArray(s.projects) && Array.isArray(s.sites) && s.sites.every((x) => Array.isArray(x.points))
const size = (points) => `${areaHectares(points).toLocaleString(undefined, { maximumFractionDigits: 1 })} ha`

export default function EarthDemo() {
  const [data, setData] = useStored('demo-earth', seed, valid)
  const [projectId, setProjectId] = useState(data.projects[0]?.id ?? null)
  const [siteId, setSiteId] = useState(null)
  const [draft, setDraft] = useState(null) // points while drawing
  const [form, setForm] = useState({ name: '', type: 'mixed' })
  const [error, setError] = useState('')
  const mapEl = useRef(null)
  const map = useRef(null)
  const layer = useRef(null)
  const drawing = draft !== null

  const project = data.projects.find((p) => p.id === projectId)
  const sites = data.sites.filter((s) => s.projectId === projectId)
  const site = sites.find((s) => s.id === siteId)

  useEffect(() => {
    const m = L.map(mapEl.current, { doubleClickZoom: false }).setView([30.066, 78.043], 14)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(m)
    layer.current = L.layerGroup().addTo(m)
    map.current = m
    return () => m.remove()
  }, [])

  useEffect(() => {
    if (!drawing) return
    const m = map.current
    const add = (e) => { setError(''); setDraft((d) => [...d, [e.latlng.lat, e.latlng.lng]]) }
    m.on('click', add)
    m.getContainer().style.cursor = 'crosshair'
    return () => { m.off('click', add); m.getContainer().style.cursor = '' }
  }, [drawing])

  useEffect(() => {
    const g = layer.current.clearLayers()
    for (const s of data.sites.filter((x) => x.projectId === projectId)) {
      const on = s.id === siteId
      const poly = L.polygon(s.points, { color: on ? '#2f5ff0' : '#157a6f', weight: on ? 4 : 2, fillOpacity: 0.25, interactive: !drawing })
      const label = document.createElement('span')
      label.textContent = s.name
      poly.bindTooltip(label).on('click', () => setSiteId(s.id)).addTo(g)
    }
    if (draft?.length) {
      L.polygon(draft, { color: '#c2410c', weight: 2, dashArray: '5 5', interactive: false }).addTo(g)
      draft.forEach((p) => L.circleMarker(p, { radius: 5, color: '#c2410c', fillColor: '#fff', fillOpacity: 1, interactive: false }).addTo(g))
    }
  }, [data.sites, projectId, siteId, draft, drawing])

  // Move the map only when the project changes, not on every edit.
  useEffect(() => {
    const pts = data.sites.filter((s) => s.projectId === projectId).flatMap((s) => s.points)
    if (pts.length) map.current.fitBounds(pts, { padding: [40, 40], maxZoom: 16 })
  }, [projectId]) // eslint-disable-line

  const openProject = (id) => { setProjectId(id); setSiteId(null); setDraft(null); setError('') }
  const addProject = (e) => {
    e.preventDefault()
    const name = form.name.trim()
    if (!name) return
    const id = newId()
    setData((d) => ({ ...d, projects: [...d.projects, { id, name, type: form.type }] }))
    setForm({ name: '', type: 'mixed' })
    openProject(id)
  }
  const removeProject = (p) => {
    if (!window.confirm(`Delete “${p.name}” and its sites from this demo?`)) return
    const rest = data.projects.filter((x) => x.id !== p.id)
    setData((d) => ({ projects: d.projects.filter((x) => x.id !== p.id), sites: d.sites.filter((s) => s.projectId !== p.id) }))
    if (p.id === projectId) openProject(rest[0]?.id ?? null)
  }
  const finish = () => {
    if (!isSimple(draft)) { setError('The boundary crosses itself. Undo a point and try again.'); return }
    const id = newId()
    setData((d) => ({ ...d, sites: [...d.sites, { id, projectId, name: `Site ${sites.length + 1}`, points: draft, created: Date.now() }] }))
    setDraft(null)
    setSiteId(id)
  }
  const removeSite = (s) => {
    if (!window.confirm(`Delete “${s.name}” from this demo?`)) return
    setData((d) => ({ ...d, sites: d.sites.filter((x) => x.id !== s.id) }))
    setSiteId(null)
  }
  const small = 'btn-ghost px-3.5! py-2! text-[13px]! disabled:opacity-50'

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <aside className="card h-fit rounded-2xl! p-4">
          <h2 className="font-semibold text-ink">Projects</h2>
          <ul className="mt-2 space-y-1">
            {data.projects.map((p) => (
              <li key={p.id} className={`flex items-center rounded-xl ${p.id === projectId ? 'bg-azure-soft' : ''}`}>
                <button type="button" aria-pressed={p.id === projectId} onClick={() => openProject(p.id)} className="min-w-0 flex-1 px-3 py-2 text-left text-sm">
                  <span className="block font-medium break-words text-ink">{p.name}</span>
                  <span className="text-[12.5px] text-slate">{p.type} · {data.sites.filter((s) => s.projectId === p.id).length} sites</span>
                </button>
                <button type="button" aria-label={`Delete project ${p.name}`} onClick={() => removeProject(p)} className="p-3 text-muted hover:text-red-700"><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
          <form onSubmit={addProject} className="mt-4 space-y-2 border-t border-line pt-4">
            <input className="input py-2! text-sm!" aria-label="New project name" placeholder="New project name" maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <select className="input py-2! text-sm!" aria-label="Project type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            <button className={`${small} w-full`} disabled={!form.name.trim()}><Plus size={14} /> Create project</button>
          </form>
        </aside>

        <section aria-label="Site map">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {!drawing && <button type="button" className="btn-primary px-4! py-2.5! text-[13px]! disabled:opacity-50" disabled={!project} onClick={() => { setDraft([]); setSiteId(null) }}><MapPinned size={15} /> Draw a site</button>}
            {drawing && (
              <>
                <button type="button" className="btn-primary px-4! py-2.5! text-[13px]! disabled:opacity-50" disabled={draft.length < 3} onClick={finish}>Finish site</button>
                <button type="button" className={small} disabled={!draft.length} onClick={() => { setError(''); setDraft((d) => d.slice(0, -1)) }}>Undo point</button>
                <button type="button" className={small} onClick={() => { setDraft(null); setError('') }}>Cancel</button>
              </>
            )}
            <p role="status" className="text-[13px] text-slate">
              {drawing ? (draft.length < 3 ? `Click the map to add corners (${draft.length} of at least 3).` : `${draft.length} corners, ${size(draft)}`) : project ? 'Click a site to see its metrics.' : 'Create a project first.'}
            </p>
          </div>
          {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
          <div ref={mapEl} className="isolate h-[420px] rounded-2xl border border-line bg-mist" />
          <ul className="mt-3 flex flex-wrap gap-2">
            {sites.map((s) => (
              <li key={s.id}><button type="button" disabled={drawing} aria-pressed={s.id === siteId} onClick={() => { setSiteId(s.id); map.current.fitBounds(s.points, { padding: [60, 60], maxZoom: 16 }) }}
                className={`rounded-full border px-3 py-1 text-[13px] ${s.id === siteId ? 'border-azure bg-azure-soft text-ink' : 'border-line bg-white text-slate'}`}>{s.name}</button></li>
            ))}
          </ul>
        </section>
      </div>

      {site && (
        <section className="card rounded-2xl! p-5" aria-label="Site details">
          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-0 flex-1 text-sm font-semibold text-ink">Site name
              <input className="input mt-1 py-2! font-normal" maxLength={80} value={site.name}
                onChange={(e) => setData((d) => ({ ...d, sites: d.sites.map((s) => (s.id === site.id ? { ...s, name: e.target.value } : s)) }))} />
            </label>
            <p className="pb-2 text-sm text-slate">Area <strong className="text-ink">{size(site.points)}</strong></p>
            <button type="button" className={small} onClick={() => removeSite(site)}><Trash2 size={14} /> Delete site</button>
          </div>
          <h2 className="mt-5 text-sm font-semibold text-ink">Last 12 months <span className="font-normal text-slate">(simulated data)</span></h2>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {METRICS.map((m) => <MetricChart key={m.key} label={m.label} digits={m.digits} points={series(site.id, m, site.created)} />)}
          </div>
        </section>
      )}
    </div>
  )
}
