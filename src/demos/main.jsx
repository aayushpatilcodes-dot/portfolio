import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { projects } from '../data/projects'
import Shell from './Shell'
import '../index.css'

const DEMOS = {
  rag: lazy(() => import('./RagDemo')),
  iroc: lazy(() => import('./TerrainDemo')),
  sih: lazy(() => import('./CrowdDemo')),
  meet: lazy(() => import('./MeetDemo')),
  earth: lazy(() => import('./EarthDemo')),
}

const id = document.body.dataset.demo
const Demo = DEMOS[id]

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Shell project={projects.find((p) => p.id === id)}>
      <Suspense fallback={<p className="text-slate">Loading demo…</p>}>
        <Demo />
      </Suspense>
    </Shell>
  </StrictMode>,
)
