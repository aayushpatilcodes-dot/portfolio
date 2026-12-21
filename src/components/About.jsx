import { about, profile } from '../data/profile'
import { Reveal, Section, SectionHeader } from './ui'

export default function About() {
  return (
    <Section id="about">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeader id="about" eyebrow="About" title="Engineering AI that" accent="holds up in the real world." />
            <Reveal delay={0.15}>
              <div className="mt-10 grid grid-cols-3 gap-3">
                {about.stats.map((s) => (
                  <div key={s.label} className="card p-4 sm:p-5">
                    <div className="text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-[2.2rem]">
                      {s.value}
                      <span className="text-base font-medium text-muted">{s.unit}</span>
                    </div>
                    <p className="mt-2 text-[12px] leading-snug text-slate">{s.label}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <div>
            <div className="space-y-6 text-[17px] leading-[1.75] text-slate">
              {about.paragraphs.map((p, i) => (
                <Reveal key={i} delay={i * 0.04}>
                  <p className={i === 0 ? 'text-[20px] leading-[1.6] text-ink' : ''}>{p}</p>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.1}>
              <div className="mt-12 grid gap-3 sm:grid-cols-3">
                {about.principles.map((p, i) => (
                  <div key={p.k} className="glow-border card p-5">
                    <span className="font-mono text-[11px] text-muted">0{i + 1}</span>
                    <h3 className="mt-3 text-[15px] font-semibold text-ink">{p.k}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate">{p.v}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-8 font-mono text-[12px] text-muted">
                Speaks {profile.languages.join(' · ')}
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </Section>
  )
}
