import { ArrowLeft, Info } from 'lucide-react'
import { GithubIcon } from '../components/ui'

const BASE = import.meta.env.BASE_URL

export default function Shell({ project: p, children }) {
  return (
    <>
      <header className="border-b border-line bg-white/80">
        <div className="container-x flex items-center justify-between gap-3 py-3">
          <a href={`${BASE}#projects`} className="inline-flex items-center gap-2 text-sm font-semibold text-slate hover:text-ink">
            <ArrowLeft size={16} /> Portfolio
          </a>
          <a href={p.url} target="_blank" rel="noreferrer" className="btn-ghost px-4! py-2! text-[13px]!">
            <GithubIcon className="h-4 w-4" /> Code
          </a>
        </div>
      </header>
      <main className="container-x py-8 sm:py-10">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink">{p.name}</h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-slate">{p.summary}</p>
        <p className="mt-4 mb-7 flex max-w-3xl gap-2.5 rounded-2xl border border-line bg-azure-soft/50 px-4 py-3 text-[13.5px] leading-relaxed text-slate">
          <Info size={16} className="mt-0.5 shrink-0 text-azure" />
          <span>{p.demoNote}</span>
        </p>
        {children}
      </main>
    </>
  )
}
