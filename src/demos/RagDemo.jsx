import { useEffect, useMemo, useRef, useState } from 'react'
import { FileText, Send, Upload } from 'lucide-react'
import { askGroq, GroqSettings, useGroq } from './groq'
import { readPdf } from './pdf'
import { BM25, retrieve } from './rag'

const SAMPLE = { name: 'network-guide.pdf', url: `${import.meta.env.BASE_URL}demo-assets/rag/network-guide.pdf` }
const QUESTIONS = [
  'Why does my client have a 169.254 address?',
  'How do I restore factory default settings?',
  'Hosts in the same VLAN on two switches cannot communicate',
  'What is the recipe for chocolate cake?',
]
const REFUSAL = 'I could not find enough information in this manual to answer that question.'
const SYSTEM = `You are a Network Support Assistant. Answer using ONLY the provided technical manual context.
1. Never invent CLI commands, IP addresses, defaults or steps not supported by the context.
2. If the context is not enough, say that the manual does not provide enough information.
3. Include relevant warnings from the context.
4. Cite sources inline as [filename, p.X].
Answer in plain text with short numbered steps. Do not use Markdown.`

export default function RagDemo() {
  const groq = useGroq()
  const [doc, setDoc] = useState(null)
  const [loading, setLoading] = useState('Reading the sample manual…')
  const [error, setError] = useState('')
  const [question, setQuestion] = useState('')
  const [turns, setTurns] = useState([])
  const [busy, setBusy] = useState(false)
  const latest = useRef(0)
  const endRef = useRef(null)
  const index = useMemo(() => doc && new BM25(doc.sections), [doc])

  const load = async (name, url, getData) => {
    const run = ++latest.current
    setError('')
    setLoading(`Reading ${name}…`)
    try {
      const { pages, sections } = await readPdf(await getData(), name, (n, all) => run === latest.current && setLoading(`Reading ${name}: page ${n} of ${all}`))
      if (run !== latest.current) return
      if (!sections.length) throw new Error('No text was found in that PDF. Scanned pages need OCR first.')
      setDoc({ name, url, pages, sections })
      setTurns([])
    } catch (e) {
      if (run === latest.current) setError(e.message || 'That PDF could not be read.')
    } finally {
      if (run === latest.current) setLoading('')
    }
  }

  const loadSample = () => load(SAMPLE.name, SAMPLE.url, async () => {
    const res = await fetch(SAMPLE.url)
    if (!res.ok) throw new Error('The sample manual could not be loaded.')
    return res.arrayBuffer()
  })

  useEffect(() => { loadSample() }, []) // eslint-disable-line
  useEffect(() => { if (turns.length) endRef.current?.scrollIntoView({ block: 'nearest' }) }, [turns])

  const ask = async (q) => {
    q = q.trim()
    if (!q || !index || busy || loading) return
    setQuestion('')
    const hits = retrieve(index, q)
    let answer = null, failed = ''
    if (hits.length && groq.key) {
      setBusy(true)
      try {
        const context = hits.map((h) => `[Source: ${h.source}, Page: ${h.page}]\n${h.text}`).join('\n\n---\n\n')
        answer = await askGroq(groq, SYSTEM, `Question:\n${q}\n\nTechnical Manual Context:\n${context}`)
      } catch (e) {
        failed = e.message
      }
      setBusy(false)
    }
    setTurns((t) => [...t, { q, hits, answer, failed, url: doc.url }])
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <section className="card flex min-h-[460px] flex-col rounded-2xl! p-5" aria-label="Chat">
        <div className="flex-1 space-y-6" aria-live="polite">
          {!turns.length && (
            <div>
              <p className="text-sm text-slate">Try one of these, or type your own question. The last one is off-topic on purpose.</p>
              <div className="mt-3 flex flex-col items-start gap-2">
                {(doc?.name === SAMPLE.name || !doc ? QUESTIONS : []).map((q) => (
                  <button key={q} type="button" disabled={!index || !!loading} onClick={() => ask(q)} className="rounded-xl border border-line bg-white px-3.5 py-2 text-left text-sm text-ink hover:border-azure/40 disabled:opacity-50">{q}</button>
                ))}
              </div>
            </div>
          )}
          {turns.map((t, i) => <Turn key={i} t={t} />)}
          {busy && <p className="text-sm text-slate">Writing an answer…</p>}
          <div ref={endRef} />
        </div>
        <form className="mt-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(question) }}>
          <input className="input min-w-0" aria-label="Your question" placeholder="Ask about the manual" value={question} onChange={(e) => setQuestion(e.target.value)} />
          <button className="btn-primary shrink-0 disabled:opacity-50" disabled={!index || !!loading || busy || !question.trim()}><Send size={15} /> Ask</button>
        </form>
      </section>

      <aside className="space-y-4">
        <div className="card rounded-2xl! p-4 text-sm">
          <h2 className="font-semibold text-ink">Manual</h2>
          {doc && (
            <p className="mt-2 text-slate">
              <a href={doc.url} target="_blank" rel="noreferrer" className="font-medium break-all text-azure underline">{doc.name}</a><br />
              {doc.pages} pages, {doc.sections.length} searchable sections
            </p>
          )}
          {loading && <p role="status" className="mt-2 text-slate">{loading}</p>}
          {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
          <label className="btn-ghost mt-3 w-full cursor-pointer px-4! py-2.5! text-[13px]! focus-within:outline-2 focus-within:outline-azure">
            <Upload size={15} /> Use your own PDF
            <input type="file" accept="application/pdf,.pdf" className="sr-only"
              onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) load(f.name, URL.createObjectURL(f), () => f.arrayBuffer()) }} />
          </label>
          {doc && doc.name !== SAMPLE.name && <button type="button" onClick={loadSample} className="mt-3 text-azure underline">Back to the sample manual</button>}
          <p className="mt-3 text-[12.5px] text-muted">Your PDF is read in this tab and is not uploaded.</p>
        </div>
        <GroqSettings groq={groq} purpose="Without a key, the demo quotes the matching sections. With one, the matching sections and your question go to Groq, which writes the answer." />
      </aside>
    </div>
  )
}

function Turn({ t }) {
  return (
    <article>
      <h2 className="ml-auto w-fit max-w-[85%] rounded-2xl bg-azure px-4 py-2.5 text-sm font-medium text-white">{t.q}</h2>
      {!t.hits.length && <p className="mt-3 text-[15px] text-ink">{REFUSAL}</p>}
      {t.failed && <p role="alert" className="mt-3 text-sm text-red-700">{t.failed} Showing the matching sections instead.</p>}
      {t.answer && <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-wrap text-ink">{t.answer}</p>}
      {!t.answer && t.hits[0] && (
        <div className="mt-3">
          <p className="text-[13px] text-muted">From the manual:</p>
          <h3 className="mt-1 font-semibold text-ink">{t.hits[0].heading}</h3>
          <p className="mt-1 text-[15px] leading-relaxed whitespace-pre-wrap text-ink">{t.hits[0].body}</p>
        </div>
      )}
      {t.hits.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Sources">
          {t.hits.map((h) => (
            <li key={h.index}>
              <a href={`${t.url}#page=${h.page}`} target="_blank" rel="noreferrer" title={h.heading} className="inline-flex items-center gap-2 rounded-xl border border-line bg-pearl px-3 py-2 text-[12.5px] text-slate hover:border-azure/40">
                <FileText size={14} className="shrink-0 text-azure" /> {h.source}, p. {h.page} · matches {Math.round(h.coverage * 100)}% of the question
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
