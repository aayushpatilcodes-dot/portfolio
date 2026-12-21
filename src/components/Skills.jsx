import { skillGroups } from '../data/profile'
import { ICONS, Reveal, Section, SectionHeader } from './ui'

export default function Skills() {
  return (
    <Section id="skills" className="bg-gradient-to-b from-transparent via-mist/60 to-transparent">
      <div className="container-x">
        <SectionHeader
          id="skills"
          eyebrow="Technical skills"
          title="A toolkit shaped by"
          accent="shipping projects."
          lead="Every skill listed here appears in my coursework, internship or the repositories below — no percentages, no padding."
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skillGroups.map((g, i) => {
            const Icon = ICONS[g.icon]
            return (
              <Reveal
                key={g.id}
                delay={(i % 4) * 0.05}
                className={`${g.wide ? 'lg:col-span-2' : ''}`}
              >
                <article
                  className={`glow-border card group flex h-full flex-col p-6 transition-transform duration-500 hover:-translate-y-1 ${
                    g.accent ? 'bg-gradient-to-br from-white via-white to-lavender-soft/70' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`grid h-10 w-10 place-items-center rounded-2xl border transition-colors duration-500 ${
                        g.accent
                          ? 'border-lavender/20 bg-lavender-soft text-lavender'
                          : 'border-line bg-pearl text-azure group-hover:bg-azure-soft'
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.8} />
                    </span>
                    <span className="font-mono text-[11px] text-muted">{String(g.items.length).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-5 text-[16px] font-semibold tracking-tight text-ink">{g.title}</h3>
                  {g.note && <p className="mt-1.5 text-[13px] leading-relaxed text-slate">{g.note}</p>}
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {g.items.map((s) => (
                      <li key={s} className="chip">{s}</li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </Section>
  )
}
