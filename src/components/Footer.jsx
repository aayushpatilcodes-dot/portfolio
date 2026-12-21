import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { navItems, profile } from '../data/profile'
import { GithubIcon, LinkedinIcon } from './ui'

export function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.9)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href="#home"
          aria-label="Back to top"
          initial={{ opacity: 0, y: 12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.9 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full border border-line bg-white/90 text-ink shadow-[var(--shadow-lift)] backdrop-blur transition-colors hover:text-azure sm:bottom-8 sm:right-8"
        >
          <ArrowUp size={18} />
        </motion.a>
      )}
    </AnimatePresence>
  )
}

export default function Footer() {
  return (
    <footer className="border-t border-line py-12">
      <div className="container-x flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[15px] font-semibold tracking-tight text-ink">{profile.name}</p>
          <p className="mt-1 text-[13px] text-slate">{profile.title} · {profile.location}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-slate">
            {navItems.map((n) => (
              <li key={n.id}><a href={`#${n.id}`} className="hover:text-ink">{n.label}</a></li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-slate hover:text-ink">
            <GithubIcon className="h-4 w-4" />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-slate hover:text-ink">
            <LinkedinIcon className="h-4 w-4" />
          </a>
        </div>
      </div>
      <p className="container-x mt-8 font-mono text-[11px] text-muted">© {new Date().getFullYear()} {profile.name}. Designed & built with React, Tailwind CSS and Framer Motion.</p>
    </footer>
  )
}
