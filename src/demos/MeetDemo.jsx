import { useEffect, useState } from 'react'
import { Bell, Check, FastForward, RotateCcw } from 'lucide-react'
import { askGroq, GroqSettings, useGroq } from './groq'
import { extractItems, iso, normaliseItems, sweep } from './meet'
import { newId, useStored } from './storage'

const DAY = 864e5
const SAMPLE = `Priya: Thanks for joining. We agreed to launch the beta to 50 customers this month.
Rahul: I'll fix the login timeout bug by tomorrow.
Priya: Great. Sara, can you prepare the onboarding email by Friday?
Sara: Sure. I also think the pricing page looks good now.
Rahul: We decided to move the logs to PostgreSQL. I will write the migration script by next week.
Priya: We need to book a room for the customer demo.
Sara: The weather has been terrible lately.`
const SYSTEM = `You read a meeting transcript and extract every concrete decision and action item.
For each action item give "task", "owner" (or "Unassigned"), "deadline" (YYYY-MM-DD when it can be resolved, otherwise the phrase, or null) and "decision" (the decision or context it came from, in one sentence).
Only extract genuine action items, not general discussion. If there are none, return an empty list.
Respond with strict JSON: {"items": [{"task": "...", "owner": "...", "deadline": "..." or null, "decision": "..."}]}`

const empty = () => ({ items: [], reminders: [], offset: 0 })
const valid = (s) => Array.isArray(s.items) && Array.isArray(s.reminders) && Number.isFinite(s.offset)
const runSweep = (s) => {
  const sent = sweep(s.items, s.reminders, Date.now() + s.offset)
  return sent.length ? { ...s, reminders: [...sent, ...s.reminders] } : s
}

export default function MeetDemo() {
  const groq = useGroq()
  const [state, setState] = useStored('demo-meet', empty, valid)
  const [title, setTitle] = useState('Weekly product sync')
  const [text, setText] = useState(SAMPLE)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const now = Date.now() + state.offset
  const today = iso(new Date(now))

  useEffect(() => { setState(runSweep) }, [setState]) // like the app: a sweep on every load

  const process = async () => {
    setError('')
    setMessage('')
    setBusy(true)
    try {
      const when = new Date(now)
      let found
      if (groq.key) {
        const reply = await askGroq(groq, SYSTEM, `Today is ${when.toDateString()}.\n\n${text}`, true)
        let parsed
        try { parsed = JSON.parse(reply) } catch { throw new Error('The model did not return valid JSON. Try again.') }
        found = normaliseItems(parsed.items, when)
      } else found = extractItems(text, when)
      const meeting = title.trim() || `Meeting ${today}`
      setState((s) => ({ ...s, items: [...s.items, ...found.map((i) => ({ ...i, id: newId(), meeting, status: 'pending', createdAt: Date.now() + s.offset }))] }))
      setMessage(found.length ? `Found ${found.length} action item${found.length > 1 ? 's' : ''}.` : 'No clear action items were found in this transcript.')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const setStatus = (id, status) => setState((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, status } : i)) }))
  const remind = (it) => setState((s) => ({
    ...s,
    reminders: [{ itemId: it.id, at: Date.now() + s.offset, text: `Reminder to ${it.owner}: "${it.task}" (deadline: ${it.deadline || 'not specified'}).` }, ...s.reminders],
  }))
  const byDate = (a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999')
  const list = (status) => state.items.filter((i) => i.status === status).sort(byDate)

  const column = (label, status, none) => (
    <section className="card rounded-2xl! p-5">
      <h2 className="font-semibold text-ink">{label} ({list(status).length})</h2>
      {!list(status).length && <p className="mt-2 text-sm text-slate">{none}</p>}
      <ul className="mt-3 divide-y divide-line">
        {list(status).map((it) => (
          <li key={it.id} className="py-3.5">
            <p className="font-medium text-ink">{it.task}</p>
            <p className="mt-0.5 text-[13px] text-slate">
              {it.owner} · {it.deadline ? `due ${it.deadline}` : 'no deadline'}
              {status === 'pending' && /^\d{4}-/.test(it.deadline || '') && it.deadline < today && <strong className="text-red-700"> · overdue</strong>} · {it.meeting}
            </p>
            {it.decision && <p className="mt-1 text-[12.5px] text-muted">Decision: {it.decision}</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              {status === 'pending' ? (
                <>
                  <button type="button" className="btn-ghost px-3! py-1.5! text-[12.5px]!" onClick={() => setStatus(it.id, 'completed')}><Check size={13} /> Mark complete</button>
                  <button type="button" className="btn-ghost px-3! py-1.5! text-[12.5px]!" onClick={() => remind(it)}><Bell size={13} /> Remind now</button>
                </>
              ) : <button type="button" className="btn-ghost px-3! py-1.5! text-[12.5px]!" onClick={() => setStatus(it.id, 'pending')}><RotateCcw size={13} /> Reopen</button>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="card rounded-2xl! p-5">
        <label className="block text-sm font-semibold text-ink">Meeting title
          <input className="input mt-1.5 py-2! font-normal" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="mt-4 block text-sm font-semibold text-ink">Transcript
          <textarea rows={11} className="input mt-1.5 text-sm! font-normal" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <button type="button" className="btn-primary mt-4 disabled:opacity-50" disabled={busy || !text.trim()} onClick={process}>{busy ? 'Reading the transcript…' : 'Extract action items'}</button>
        <p role="status" className="mt-3 text-sm text-slate">{message}</p>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </section>
      <div className="space-y-5">
        <section className="card rounded-2xl! p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-ink">Follow-up log</h2>
            <button type="button" className="btn-ghost px-3! py-1.5! text-[12.5px]!" onClick={() => setState((s) => runSweep({ ...s, offset: s.offset + DAY }))}><FastForward size={13} /> Skip to the next day</button>
          </div>
          <p className="mt-1 text-[13px] text-slate">Demo date: {today}. Reminders are simulated; no email is sent.</p>
          {!state.reminders.length && <p className="mt-3 text-sm text-slate">No reminders yet. Items due within a day are reminded once a day until they are done.</p>}
          <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto text-[13px] text-ink">
            {state.reminders.map((r, i) => <li key={i}><span className="font-mono text-[11.5px] text-muted">{iso(new Date(r.at))}</span> {r.text}</li>)}
          </ul>
        </section>
        <GroqSettings groq={groq} purpose="Without a key, simple rules find phrases such as “I'll…” and “Sara, can you…”. With one, the transcript goes to Groq and an LLM reads it, as in the original project." />
      </div>
      {column('Pending', 'pending', 'Extract a transcript to create some.')}
      {column('Completed', 'completed', 'Nothing completed yet.')}
      {(state.items.length > 0 || state.offset > 0) && <button type="button" className="justify-self-start text-sm text-slate underline" onClick={() => { setState(empty()); setMessage('') }}>Clear demo data</button>}
    </div>
  )
}
