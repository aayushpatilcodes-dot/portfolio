import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Play, X, ExternalLink } from 'lucide-react'
import { projects } from '../data/projects'
import ProjectVisual from './ProjectVisual'
import { GithubIcon, Reveal, Section, SectionHeader } from './ui'

const BASE = import.meta.env.BASE_URL

const TONE = {
  blue: 'text-azure bg-azure-soft',
  violet: 'text-lavender bg-lavender-soft',
  cyan: 'text-cyan bg-cyan-soft',
  lavender: 'text-lavender bg-lavender-soft',
  teal: 'text-teal bg-[#e3f5f2]',
}

// Bento placement on a 12-column grid (lg+)
const LAYOUT = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7']

function ProjectCard({ p, index, onOpen }) {
  const large = index < 2
  return (
    <Reveal delay={(index % 3) * 0.06} className={LAYOUT[index]}>
      <article className="glow-border card group flex h-full flex-col overflow-hidden transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
        {/* Cover is a mouse/touch shortcut; keyboard and screen-reader users get the "Case study" button. */}
        <div
          onClick={() => onOpen(p)}
          className="relative block cursor-pointer overflow-hidden border-b border-line"
          aria-hidden="true"
        >
          <div className={`${large ? 'aspect-[16/8.5]' : 'aspect-[16/10]'} transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]`}>
            <ProjectVisual kind={p.visual} />
          </div>
          <span className={`absolute left-4 top-4 rounded-full px-2.5 py-1 font-mono text-[10.5px] font-medium backdrop-blur ${TONE[p.tone]}`}>
            {p.category}
          </span>
          <span className="absolute right-4 top-4 font-mono text-[11px] text-slate/70">0{index + 1}</span>
        </div>

        <div className="flex flex-1 flex-col p-6 sm:p-7">
          <p className="font-mono text-[11.5px] text-muted">{p.tagline}</p>
          <h3 className="mt-2 text-[21px] font-semibold tracking-[-0.025em] text-ink">{p.name}</h3>
          <p className="mt-3 text-[14.5px] leading-relaxed text-slate">{p.summary}</p>

          {large && p.metrics && (
            <dl className="mt-5 grid grid-cols-4 gap-2 rounded-2xl border border-line bg-pearl/70 p-3">
              {p.metrics.map((m) => (
                <div key={m.l} className="text-center">
                  <dt className="sr-only">{m.l}</dt>
                  <dd className="text-[17px] font-semibold tracking-tight text-ink">{m.v}</dd>
                  <dd className="mt-0.5 text-[10.5px] leading-tight text-slate">{m.l}</dd>
                </div>
              ))}
            </dl>
          )}

          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
            {p.stack.slice(0, large ? 7 : 5).map((s) => (
              <li key={s} className="chip px-2.5! py-0.5! text-[11.5px]!">{s}</li>
            ))}
            {p.stack.length > (large ? 7 : 5) && (
              <li className="chip px-2.5! py-0.5! text-[11.5px]! text-muted!">+{p.stack.length - (large ? 7 : 5)}</li>
            )}
          </ul>

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
            {p.demo ? (
              <a href={`${BASE}${p.demo}`} className="btn-primary px-4! py-2.5! text-[13px]!">
                <Play size={14} /> Live demo<span className="sr-only">: {p.name}</span>
              </a>
            ) : (
              p.liveUrl && (
                <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn-primary px-4! py-2.5! text-[13px]!">
                  <Play size={14} /> Live demo<span className="sr-only">: {p.name}</span>
                </a>
              )
            )}
            <button type="button" onClick={() => onOpen(p)} className="btn-ghost px-4! py-2.5! text-[13px]!" aria-haspopup="dialog">
              Case study<span className="sr-only">: {p.name}</span> <ArrowUpRight size={15} />
            </button>
            <a href={p.url} target="_blank" rel="noreferrer" className="btn-ghost px-4! py-2.5! text-[13px]!" >
              <GithubIcon className="h-4 w-4" /> Code<span className="sr-only"> for {p.name} on GitHub</span>
            </a>
            {p.demo && p.liveUrl && (
              <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn-ghost px-4! py-2.5! text-[13px]!">
                <ExternalLink size={14} /> Full app<span className="sr-only">: {p.name} deployed</span>
              </a>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  )
}

function ProjectDialog({ p, onClose }) {
  const closeRef = useRef(null)
  const lastFocus = useRef(null)

  useEffect(() => {
    lastFocus.current = document.activeElement
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') {
        const nodes = document.querySelectorAll('#project-dialog a, #project-dialog button')
        const first = nodes[0], last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
      lastFocus.current?.focus?.()
    }
  }, [onClose])

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-ink/25 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <motion.div
        id="project-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 30, opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-[28px] border border-line bg-white shadow-[var(--shadow-lift)] sm:rounded-[28px]"
      >
        <div className="relative aspect-[16/7] border-b border-line">
          <ProjectVisual kind={p.visual} />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-line bg-white/90 backdrop-blur hover:bg-white"
            aria-label="Close case study"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 sm:p-10">
          <span className={`rounded-full px-2.5 py-1 font-mono text-[10.5px] font-medium ${TONE[p.tone]}`}>{p.category}</span>
          <h3 id="project-dialog-title" className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-ink">{p.name}</h3>
          <p className="mt-1 font-mono text-[12px] text-muted">{p.tagline}</p>
          <p className="mt-5 text-[16px] leading-relaxed text-slate">{p.summary}</p>

          <div className="mt-8 rounded-2xl border border-line bg-pearl p-5">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">The problem</h4>
            <p className="mt-2 text-[15px] leading-relaxed text-ink">{p.problem}</p>
          </div>

          <h4 className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">What it does</h4>
          <ul className="mt-3 space-y-2.5">
            {p.features.map((f) => (
              <li key={f} className="flex gap-3 text-[14.5px] leading-relaxed text-slate">
                <span className="mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-azure-soft text-azure">
                  <Check size={10} strokeWidth={3} />
                </span>
                {f}
              </li>
            ))}
          </ul>

          {p.metrics && (
            <>
              <h4 className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">At a glance</h4>
              <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {p.metrics.map((m) => (
                  <div key={m.l} className="flex flex-col-reverse rounded-2xl border border-line p-4">
                    <dt className="mt-1 text-[12px] text-slate">{m.l}</dt>
                    <dd className="text-2xl font-semibold tracking-tight text-ink">{m.v}</dd>
                  </div>
                ))}
              </dl>
              {p.metricsNote && <p className="mt-2 text-[12px] text-muted">{p.metricsNote}</p>}
            </>
          )}

          {p.context && (
            <p className="mt-8 border-l-2 border-lavender/50 pl-4 text-[14px] leading-relaxed text-slate">{p.context}</p>
          )}

          <h4 className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Built with</h4>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {p.stack.map((s) => <li key={s} className="chip">{s}</li>)}
          </ul>

          <div className="mt-10 flex flex-wrap gap-3">
            {p.demo ? (
              <a href={`${BASE}${p.demo}`} className="btn-primary"><Play size={15} /> Live demo</a>
            ) : (
              p.liveUrl && (
                <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn-primary">
                  <Play size={15} /> Live demo
                </a>
              )
            )}
            <a href={p.url} target="_blank" rel="noreferrer" className="btn-ghost">
              <GithubIcon className="h-4 w-4" /> View repository <ExternalLink size={14} />
            </a>
            {p.demo && p.liveUrl && (
              <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn-ghost">
                <ExternalLink size={14} /> Full deployed app
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Projects() {
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  return (
    <Section id="projects">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            id="projects"
            eyebrow="Featured projects"
            title="Four builds, from"
            accent="retrieval to rotorcraft."
            lead="Generative AI, computer vision on the edge and full-stack geospatial software — each one live to try in your browser, with the code on GitHub."
          />
          <Reveal delay={0.15}>
            <a href="https://github.com/aayushpatilcodes-dot" target="_blank" rel="noreferrer" className="btn-ghost shrink-0">
              <GithubIcon className="h-4 w-4" /> @aayushpatilcodes-dot
            </a>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
          {projects.map((p, i) => (
            <ProjectCard key={p.id} p={p} index={i} onOpen={setOpen} />
          ))}
        </div>
      </div>

      <AnimatePresence>{open && <ProjectDialog p={open} onClose={close} />}</AnimatePresence>
    </Section>
  )
}
