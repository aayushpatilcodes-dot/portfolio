// Rule-based stand-in for the LLM step, plus a port of reminders.py. Dates are local "YYYY-MM-DD".
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const HOUR = 3600e3

export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

const MONTH_RE = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*'
const WHEN = new RegExp(
  `\\b(?:(?:by|before|on|until|due|for)\\s+)?(?:the\\s+)?(\\d{4}-\\d{2}-\\d{2}|today|tonight|tomorrow|end of (?:the )?(?:day|week|month)|next week|(?:(?:next|this)\\s+)?(?:${DAYS.join('|')})|${MONTH_RE}\\s+\\d{1,2}(?:st|nd|rd|th)?\\b|\\d{1,2}(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH_RE})\\b`, 'i')

export function findDeadline(text, now) {
  const m = text.match(WHEN)
  if (!m) return null
  const p = m[1].toLowerCase()
  const done = (d) => ({ date: iso(d), phrase: m[0] })
  if (/^\d{4}-/.test(p)) return { date: p, phrase: m[0] }
  if (p === 'today' || p === 'tonight' || p.endsWith('day') && p.startsWith('end')) return done(now)
  if (p === 'tomorrow') return done(plus(now, 1))
  if (p.startsWith('end') && p.endsWith('week')) return done(plus(now, (5 - now.getDay() + 7) % 7))
  if (p.startsWith('end')) return done(new Date(now.getFullYear(), now.getMonth() + 1, 0))
  if (p === 'next week') return done(plus(now, ((8 - now.getDay()) % 7) || 7))
  const day = DAYS.findIndex((d) => p.endsWith(d))
  if (day >= 0) return done(plus(now, ((day - now.getDay() + 7) % 7) || 7))
  const month = MONTHS.indexOf(p.match(/[a-z]{3,}/g).find((w) => MONTHS.includes(w.slice(0, 3))).slice(0, 3))
  const date = Number(p.match(/\d+/)[0])
  const d = new Date(now.getFullYear(), month, date)
  if (d.getMonth() !== month) return null
  return done(d < plus(now, -1) ? new Date(now.getFullYear() + 1, month, date) : d)
}

const tidy = (task, phrase) => {
  let t = phrase ? task.replace(phrase, ' ') : task
  t = t.replace(/\b(please|also|definitely|just)\b/gi, ' ').replace(/\s+/g, ' ').replace(/\s+([,.?!])/g, '$1').replace(/^[\s,:-]+|[\s,.?!:-]+$/g, '')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export function extractItems(transcript, now = new Date()) {
  const items = []
  const lines = transcript.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^(?:\[[^\]]*\]\s*)?([A-Z][\w.'-]*(?: [A-Z][\w.'-]*){0,2})(?:\s*\([^)]*\))?\s*:\s*(.+)$/)
    return m && !/^(action|todo|decision|note)/i.test(m[1]) ? { speaker: m[1], text: m[2] } : { speaker: null, text: l }
  })
  const people = [...new Set(lines.map((l) => l.speaker).filter(Boolean))]
  const first = new Map(people.flatMap((p) => [[p.toLowerCase(), p], [p.split(' ')[0].toLowerCase(), p]]))
  const NAME = "([A-Z][\\w'-]+)"
  const known = (n) => first.get(n.toLowerCase())
  const VERB = '(?:will|to|needs to|should|is going to)'

  for (const { speaker, text } of lines) {
    let decision = '' // only linked to tasks from the same turn
    for (const s of text.split(/(?<=[.!?])\s+/)) {
      if (/\b(decided|agreed|let['’]s|we['’]ll go|we will go|decision)\b/i.test(s)) decision = s.replace(/^decision:\s*/i, '')
      if (/\b(?:won['’]t|will not|can['’]t|cannot|not going to|don['’]t)\b/i.test(s)) continue
      let owner, task, m
      if ((m = s.match(/^(?:action(?: item)?|todo)\s*:\s*(.+)/i))) {
        const o = m[1].match(new RegExp(`^${NAME}\\s+${VERB}\\s+(.+)`))
        owner = o ? known(o[1]) || o[1] : 'Unassigned'
        task = o ? o[2] : m[1]
      } else if ((m = s.match(new RegExp(`\\b${NAME},?\\s+(?:can|could|will|would) you\\s+(?:please\\s+)?(.+)`))) && known(m[1])) {
        ;[, owner, task] = m; owner = known(owner)
      } else if ((m = s.match(new RegExp(`\\b${NAME},\\s+please\\s+(.+)`))) && known(m[1])) {
        ;[, owner, task] = m; owner = known(owner)
      } else if ((m = s.match(new RegExp(`\\b${NAME}\\s+${VERB}\\s+(.+)`))) && known(m[1])) {
        ;[, owner, task] = m; owner = known(owner)
      } else if (speaker && (m = s.match(/\b(?:I['’]ll|I will|I am going to|I['’]m going to|I can|I need to)\s+(.+)/i)) && !s.endsWith('?')) {
        owner = speaker; task = m[1]
      } else if ((m = s.match(/\b(?:someone (?:should|needs to|has to)|we (?:need to|have to|must))\s+(.+)/i))) {
        owner = 'Unassigned'; task = m[1]
      } else continue
      const when = findDeadline(task, now) || findDeadline(s, now)
      const t = tidy(task, when?.phrase)
      if (t.split(' ').length < 2) continue
      items.push({ task: t, owner, deadline: when?.date || null, decision: decision === s ? '' : decision })
    }
  }
  return items
}

/** Items from the LLM: keep usable ones and resolve relative dates where we can. */
export function normaliseItems(raw, now = new Date()) {
  return (Array.isArray(raw) ? raw : []).filter((i) => i && typeof i.task === 'string' && i.task.trim()).map((i) => ({
    task: i.task.trim(),
    owner: String(i.owner || 'Unassigned'),
    deadline: i.deadline ? findDeadline(String(i.deadline), now)?.date || String(i.deadline) : null,
    decision: String(i.decision || ''),
  }))
}

export const COOLDOWN = 20 * HOUR

/** Pending items due within a day get a reminder, at most one every 20 hours. */
export function sweep(items, reminders, now) {
  const sent = []
  for (const it of items) {
    if (it.status !== 'pending' || !/^\d{4}-\d{2}-\d{2}$/.test(it.deadline || '')) continue
    const due = new Date(`${it.deadline}T00:00`).getTime()
    if (Number.isNaN(due) || due > now + 24 * HOUR) continue
    const last = Math.max(it.createdAt, ...reminders.filter((r) => r.itemId === it.id).map((r) => r.at))
    if (now - last < COOLDOWN) continue
    const late = it.deadline < iso(new Date(now))
    sent.push({ itemId: it.id, at: now, text: `Reminder to ${it.owner}: "${it.task}" ${late ? 'is overdue' : 'is due soon'} (deadline: ${it.deadline}).` })
  }
  return sent
}
