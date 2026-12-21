import { BadgeCheck } from 'lucide-react'
import { achievements, certifications } from '../data/profile'
import { ICONS, Reveal, Section, SectionHeader } from './ui'

export default function Achievements() {
  const featured = achievements.filter((a) => a.featured)
  const rest = achievements.filter((a) => !a.featured)

  return (
    <Section id="achievements" className="bg-gradient-to-b from-transparent via-mist/60 to-transparent">
      <div className="container-x">
        <SectionHeader
          id="achievements"
          eyebrow="Achievements"
          title="Tested on"
          accent="national stages."
          lead="Competitions where the work had to run on real hardware, in front of real judges."
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          {featured.map((a, i) => {
            const Icon = ICONS[a.icon]
            return (
              <Reveal key={a.title} delay={i * 0.08}>
                <article className="glow-border card group relative h-full overflow-hidden p-7 sm:p-9">
                  <div
                    className={`absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl transition-opacity duration-700 group-hover:opacity-100 ${
                      i === 0 ? 'bg-azure/15' : 'bg-lavender/20'
                    } opacity-70`}
                    aria-hidden="true"
                  />
                  <div className="relative flex items-start justify-between">
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl ${i === 0 ? 'bg-azure-soft text-azure' : 'bg-lavender-soft text-lavender'}`}>
                      <Icon size={22} strokeWidth={1.8} />
                    </span>
                    <span className="font-serif text-5xl italic leading-none text-ink/10">{a.year}</span>
                  </div>
                  <h3 className="relative mt-7 text-[22px] font-semibold leading-snug tracking-[-0.025em] text-ink">{a.title}</h3>
                  <p className="relative mt-1 font-mono text-[11.5px] text-muted">{a.org}</p>
                  <p className="relative mt-4 text-[15px] leading-relaxed text-slate">{a.body}</p>
                </article>
              </Reveal>
            )
          })}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_2fr]">
          {rest.map((a) => {
            const Icon = ICONS[a.icon]
            return (
              <Reveal key={a.title}>
                <article className="glow-border card flex h-full flex-col p-7">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-cyan-soft text-cyan">
                    <Icon size={18} strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-5 text-[18px] font-semibold tracking-tight text-ink">{a.title}</h3>
                  <p className="mt-1 font-mono text-[11.5px] text-muted">{a.org} · {a.year}</p>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-slate">{a.body}</p>
                </article>
              </Reveal>
            )
          })}

          <Reveal delay={0.08}>
            <article className="card h-full p-7" aria-labelledby="certs-title">
              <h3 id="certs-title" className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                <BadgeCheck size={14} /> Certifications & value-added courses
              </h3>
              <ol className="mt-5 grid gap-4 sm:grid-cols-2">
                {certifications.map((c) => (
                  <li key={c.title} className="rounded-2xl border border-line bg-pearl/60 p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 className="text-[16px] font-semibold text-ink">{c.title}</h4>
                      <span className="shrink-0 font-mono text-[11px] text-muted">{c.date}</span>
                    </div>
                    <p className="mt-1 text-[12.5px] font-medium text-azure">{c.issuer}</p>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate">{c.body}</p>
                  </li>
                ))}
              </ol>
            </article>
          </Reveal>
        </div>
      </div>
    </Section>
  )
}
