import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react'
import { profile } from '../data/profile'
import { GithubIcon, LinkedinIcon, Reveal, Section, SectionHeader } from './ui'

/*
 * The form needs no backend and holds no keys: on submit it composes the message into a
 * mailto: link, which opens the visitor's own email app with everything filled in.
 */
export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Please add your name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Please add a valid email address.'
    if (form.message.trim().length < 10) errs.message = 'A short message, at least 10 characters.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const subject = `Portfolio enquiry from ${form.name.trim()}`
    const body = `${form.message.trim()}\n\n— ${form.name.trim()}\n${form.email.trim()}`
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const links = [
    { label: 'Email', value: profile.email, href: `mailto:${profile.email}`, icon: Mail },
    { label: 'GitHub', value: `@${profile.githubHandle}`, href: profile.github, icon: GithubIcon, ext: true },
    { label: 'LinkedIn', value: `in/${profile.linkedinHandle}`, href: profile.linkedin, icon: LinkedinIcon, ext: true },
  ]

  return (
    <Section id="contact">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[36px] border border-line bg-white p-6 shadow-[var(--shadow-soft)] sm:p-12 lg:p-14">
          <div className="grid-bg absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_60%_80%_at_0%_0%,#000,transparent)]" aria-hidden="true" />
          <div className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(139,124,246,0.22),transparent)]" aria-hidden="true" />

          <div className="relative grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <div>
              <SectionHeader
                id="contact"
                eyebrow="Contact"
                title="Let’s build something"
                accent="reliable."
                lead="I’m looking for AI Engineer opportunities. If you’re hiring, or want to talk RAG, computer vision or robotics, I’d love to hear from you."
              />

              <Reveal delay={0.15}>
                <ul className="mt-10 space-y-3">
                  {links.map(({ label, value, href, icon: Icon, ext }) => (
                    <li key={label}>
                      <a
                        href={href}
                        {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})}
                        className="glow-border group flex items-center gap-4 rounded-2xl border border-line bg-white/80 p-4 transition hover:-translate-y-0.5"
                      >
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-pearl text-ink">
                          <Icon className="h-[18px] w-[18px]" size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">{label}</span>
                          <span className="block truncate text-[15px] font-medium text-ink">{value}</span>
                        </span>
                        <ArrowUpRight size={18} className="text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-azure" />
                      </a>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={copy} className="mt-4 inline-flex items-center gap-2 text-[13px] font-medium text-slate hover:text-ink">
                  {copied ? <Check size={14} className="text-teal" /> : <Copy size={14} />}
                  {copied ? 'Email copied' : 'Copy email address'}
                </button>
              </Reveal>
            </div>

            <Reveal delay={0.1}>
              <form onSubmit={submit} noValidate className="rounded-3xl border border-line bg-pearl/70 p-6 backdrop-blur sm:p-8" aria-describedby="form-note">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="name" label="Your name" error={errors.name}>
                    <input id="name" name="name" autoComplete="name" className="input" value={form.name} onChange={set('name')} placeholder="Jane Doe" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-err' : undefined} />
                  </Field>
                  <Field id="email" label="Your email" error={errors.email}>
                    <input id="email" name="email" type="email" autoComplete="email" className="input" value={form.email} onChange={set('email')} placeholder="jane@company.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-err' : undefined} />
                  </Field>
                </div>
                <div className="mt-5">
                  <Field id="message" label="Message" error={errors.message}>
                    <textarea id="message" name="message" rows={6} className="input resize-none" value={form.message} onChange={set('message')} placeholder="Tell me about the role or the idea…" aria-invalid={!!errors.message} aria-describedby={errors.message ? 'message-err' : undefined} />
                  </Field>
                </div>
                <button type="submit" className="btn-primary mt-6 w-full sm:w-auto">
                  <Send size={15} /> Compose email
                </button>
                <p id="form-note" className="mt-4 text-[12.5px] leading-relaxed text-muted" role="status">
                  {sent
                    ? 'Your email app should now be open with the message ready to send. If nothing opened, write to ' + profile.email + '.'
                    : 'Opens your email app with this message pre-filled — nothing is stored on this site.'}
                </p>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </Section>
  )
}

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[13px] font-medium text-ink">{label}</label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1.5 text-[12.5px] text-[#d0445f]">{error}</p>}
    </div>
  )
}
