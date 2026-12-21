import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Download, Mail, MapPin, Trophy, Drone, GraduationCap } from 'lucide-react'
import { profile } from '../data/profile'
import NeuralField from './NeuralField'
import { GithubIcon, LinkedinIcon } from './ui'

const BASE = import.meta.env.BASE_URL
const ease = [0.16, 1, 0.3, 1]

function RotatingText({ words }) {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return
    const t = setInterval(() => setI((v) => (v + 1) % words.length), 2600)
    return () => clearInterval(t)
  }, [words.length, reduce])
  return (
    <span className="relative inline-grid align-bottom" aria-live="polite">
      {/* Reserve the width of the longest phrase so the line never jumps */}
      <span className="invisible col-start-1 row-start-1 whitespace-nowrap" aria-hidden="true">
        {words.reduce((a, b) => (a.length > b.length ? a : b))}
      </span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={words[i]}
          initial={{ y: '60%', opacity: 0, filter: 'blur(6px)' }}
          animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-60%', opacity: 0, filter: 'blur(6px)' }}
          transition={{ duration: 0.55, ease }}
          className="col-start-1 row-start-1 whitespace-nowrap text-ink"
        >
          {words[i]}
          <span className="caret ml-0.5 inline-block h-[1em] w-[2px] translate-y-[3px] bg-azure" />
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Portrait() {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[400px]">
      {/* orbit rings */}
      <svg className="animate-spin-slow absolute -inset-10 h-[calc(100%+5rem)] w-[calc(100%+5rem)] text-silver" viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <linearGradient id="ring" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#3b6cf6" stopOpacity=".55" />
            <stop offset=".5" stopColor="#8b7cf6" stopOpacity=".2" />
            <stop offset="1" stopColor="#2bb8d6" stopOpacity=".55" />
          </linearGradient>
        </defs>
        <ellipse cx="200" cy="200" rx="190" ry="190" fill="none" stroke="url(#ring)" strokeWidth="1" strokeDasharray="2 7" />
        <circle cx="200" cy="10" r="4" fill="#3b6cf6" />
        <circle cx="390" cy="200" r="3" fill="#8b7cf6" />
        <circle cx="45" cy="310" r="3" fill="#2bb8d6" />
      </svg>

      {/* soft glow */}
      <div className="absolute -inset-6 rounded-[44px] bg-[radial-gradient(60%_60%_at_50%_40%,rgba(59,108,246,0.22),transparent_70%)] blur-2xl" aria-hidden="true" />

      <div className="glow-border relative h-full overflow-hidden rounded-[36px] border border-white bg-gradient-to-b from-azure-soft to-lavender-soft p-2 shadow-[var(--shadow-lift)]">
        <div className="relative h-full overflow-hidden rounded-[28px]">
          <picture>
            <source type="image/webp" srcSet={`${BASE}images/aayush-patil-480.webp 480w, ${BASE}images/aayush-patil-800.webp 800w`} sizes="(min-width: 1024px) 400px, 80vw" />
            <img
              src={`${BASE}images/aayush-patil-800.jpg`}
              srcSet={`${BASE}images/aayush-patil-480.jpg 480w, ${BASE}images/aayush-patil-800.jpg 800w`}
              sizes="(min-width: 1024px) 400px, 80vw"
              alt="Portrait of Aayush Patil smiling, wearing a white shirt"
              width="800"
              height="1067"
              fetchPriority="high"
              className="h-full w-full object-cover object-[50%_25%]"
            />
          </picture>
          {/* scan-line accent */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_60%,rgba(247,248,251,0.55))]" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-2xl border border-white/70 bg-white/70 px-3.5 py-2.5 backdrop-blur-md">
            <span className="flex items-center gap-2 text-[12.5px] font-medium text-ink">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-teal" />
              </span>
              Open to AI Engineer roles
            </span>
            <span className="font-mono text-[11px] text-slate">2027</span>
          </div>
        </div>
      </div>

      {/* floating credential chips */}
      <FloatChip className="-left-6 top-[16%] sm:-left-14" delay={0.9} icon={Trophy} label="SIH 2025" sub="Finalist" />
      <FloatChip className="-right-4 top-[46%] sm:-right-12" delay={1.05} icon={Drone} label="ISRO IRoC-U" sub="2026" tone="lav" />
      <FloatChip className="-left-3 bottom-[14%] sm:-left-10" delay={1.2} icon={GraduationCap} label="CGPA 8.1" sub="B.E. AI & ML" tone="cyan" />
    </div>
  )
}

function FloatChip({ className, delay, icon: Icon, label, sub, tone = 'blue' }) {
  const toneCls = { blue: 'bg-azure-soft text-azure', lav: 'bg-lavender-soft text-lavender', cyan: 'bg-cyan-soft text-cyan' }[tone]
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease }}
      className={`absolute z-10 ${className}`}
    >
      <div className="animate-float-slow flex items-center gap-2.5 rounded-2xl border border-white bg-white/85 py-2 pl-2 pr-3.5 shadow-[var(--shadow-lift)] backdrop-blur-md" style={{ animationDelay: `${delay}s` }}>
        <span className={`grid h-8 w-8 place-items-center rounded-xl ${toneCls}`}>
          <Icon size={16} strokeWidth={2} />
        </span>
        <span className="leading-tight">
          <span className="block text-[13px] font-semibold text-ink">{label}</span>
          <span className="block text-[11.5px] text-slate">{sub}</span>
        </span>
      </div>
    </motion.div>
  )
}

export default function Hero() {
  const reduce = useReducedMotion()
  const up = (d) => ({
    initial: reduce ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay: d, ease },
  })

  return (
    <section id="home" aria-labelledby="home-title" className="relative overflow-hidden pt-32 pb-24 sm:pt-40 lg:pb-32">
      {/* background */}
      <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,#000_30%,transparent_80%)]" aria-hidden="true" />
      <div className="absolute -top-40 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(139,124,246,0.18),transparent)]" aria-hidden="true" />
      <div className="absolute -right-40 top-40 h-[420px] w-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(43,184,214,0.16),transparent)]" aria-hidden="true" />
      <NeuralField className="opacity-80 [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]" />

      <div className="container-x relative grid items-center gap-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        <div>
          <motion.div {...up(0.05)} className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-1.5 font-mono text-[11.5px] text-slate backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-azure" /> {profile.title}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 font-mono text-[11.5px] text-muted">
              <MapPin size={12} /> {profile.location}
            </span>
          </motion.div>

          <motion.h1 id="home-title" {...up(0.15)} className="mt-7 text-[3.1rem] font-semibold leading-[0.95] tracking-[-0.05em] text-ink sm:text-7xl lg:text-[5.4rem]">
            Aayush
            <br />
            <span className="serif-accent text-[1.08em]">Patil.</span>
          </motion.h1>

          <motion.p {...up(0.28)} className="mt-7 max-w-xl text-[19px] leading-[1.55] text-slate sm:text-xl">
            Building <RotatingText words={profile.rotating} />
          </motion.p>

          <motion.p {...up(0.36)} className="mt-5 max-w-xl text-[16px] leading-relaxed text-slate">
            {profile.intro}
          </motion.p>

          <motion.div {...up(0.46)} className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#projects" className="btn-primary group">
              Explore my projects
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href={`${BASE}${profile.resume}`} download className="btn-ghost">
              <Download size={16} /> Download résumé
            </a>
            <a href="#contact" className="btn-ghost">
              <Mail size={16} /> Contact me
            </a>
          </motion.div>

          <motion.div {...up(0.56)} className="mt-10 flex items-center gap-5 text-sm text-slate">
            <a href={profile.github} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 hover:text-ink">
              <GithubIcon className="h-[18px] w-[18px]" />
              <span className="underline-offset-4 group-hover:underline">GitHub</span>
            </a>
            <span className="h-4 w-px bg-line" />
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 hover:text-ink">
              <LinkedinIcon className="h-[17px] w-[17px]" />
              <span className="underline-offset-4 group-hover:underline">LinkedIn</span>
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.25, ease }}
          className="px-8 sm:px-12 lg:px-0"
        >
          <Portrait />
        </motion.div>
      </div>

      {/* scroll cue */}
      <a href="#about" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted md:flex">
        Scroll
        <span className="relative h-9 w-[1px] overflow-hidden bg-line">
          <motion.span
            className="absolute left-0 top-0 h-3 w-full bg-azure"
            animate={reduce ? undefined : { y: [-12, 36] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </a>
    </section>
  )
}
