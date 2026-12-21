import { Briefcase, GraduationCap } from 'lucide-react'
import { education, experience } from '../data/profile'
import { Reveal, Section, SectionHeader } from './ui'

function TimelineItem({ children, last, current }) {
  return (
    <li className="relative pl-10">
      <span className={`absolute left-0 top-1.5 grid h-[18px] w-[18px] place-items-center rounded-full border-2 ${current ? 'border-azure bg-white' : 'border-silver bg-white'}`}>
        {current && <span className="h-2 w-2 rounded-full bg-azure" />}
      </span>
      {!last && <span className="absolute left-[8px] top-7 bottom-[-28px] w-px bg-gradient-to-b from-silver to-line" aria-hidden="true" />}
      {children}
    </li>
  )
}

export default function Education() {
  return (
    <Section id="education">
      <div className="container-x">
        <SectionHeader id="education" eyebrow="Education & experience" title="Where the" accent="foundation was built." />

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <div>
            <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              <GraduationCap size={14} /> Education
            </h3>
            <ol className="mt-7 space-y-7">
              {education.map((e, i) => (
                <TimelineItem key={e.school} last={i === education.length - 1} current={e.current}>
                  <Reveal delay={i * 0.06}>
                    <article className="glow-border card p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11.5px] text-muted">{e.period}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${e.current ? 'bg-azure-soft text-azure' : 'bg-mist text-slate'}`}>{e.score}</span>
                      </div>
                      <h4 className="mt-3 text-[17px] font-semibold tracking-tight text-ink">{e.school}</h4>
                      <p className="mt-1 text-[14.5px] text-slate">{e.degree}</p>
                      {e.detail && <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{e.detail}</p>}
                    </article>
                  </Reveal>
                </TimelineItem>
              ))}
            </ol>
          </div>

          <div>
            <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              <Briefcase size={14} /> Internship
            </h3>
            {experience.map((x) => (
              <Reveal key={x.company} delay={0.1}>
                <article className="glow-border card mt-7 p-6 sm:p-7">
                  <span className="font-mono text-[11.5px] text-muted">{x.period}</span>
                  <h4 className="mt-3 text-[17px] font-semibold tracking-tight text-ink">{x.role}</h4>
                  <p className="text-[14px] font-medium text-azure">{x.company}</p>
                  <ul className="mt-4 space-y-2.5">
                    {x.points.map((pt) => (
                      <li key={pt} className="flex gap-3 text-[14px] leading-relaxed text-slate">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-lavender" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}
