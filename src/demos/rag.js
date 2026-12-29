// Browser port of the keyword half of network-support-assistant (app/bm25.py, app/chunker.py).
const STOPWORDS = new Set(('a an and are as at be but by can could did do does for from had has have how i if in into is it its may me my no not ' +
  'of on or our should so such than that the their them then there these they this to us was were what when where which who why will with would you your').split(' '))

export function tokenize(text) {
  const tokens = []
  for (const m of text.toLowerCase().match(/[a-z0-9]+(?:[._/:-][a-z0-9]+)*/g) || []) {
    if (STOPWORDS.has(m)) continue
    tokens.push(m)
    if (/[-/:]/.test(m)) {
      for (const part of m.split(/[-/:]+/)) {
        if (part.length < 2 || STOPWORDS.has(part) || part === m) continue
        tokens.push(part)
        for (const num of part.match(/\d{2,}/g) || []) if (num !== part) tokens.push(num)
      }
    }
  }
  return tokens
}

export class BM25 {
  constructor(docs, k1 = 1.5, b = 0.75) {
    Object.assign(this, { docs, k1, b })
    this.freqs = docs.map((d) => {
      const f = new Map()
      for (const t of tokenize(d.text)) f.set(t, (f.get(t) || 0) + 1)
      return f
    })
    this.lens = this.freqs.map((f) => [...f.values()].reduce((a, n) => a + n, 0))
    this.avg = this.lens.reduce((a, n) => a + n, 0) / (docs.length || 1)
    this.df = new Map()
    for (const f of this.freqs) for (const t of f.keys()) this.df.set(t, (this.df.get(t) || 0) + 1)
  }

  idf(t) {
    const n = this.df.get(t) || 0
    return Math.log(1 + (this.docs.length - n + 0.5) / (n + 0.5))
  }

  search(query, topK = 5) {
    const terms = [...new Set(tokenize(query))]
    return this.docs
      .map((doc, i) => {
        const norm = this.k1 * (1 - this.b + (this.b * this.lens[i]) / this.avg)
        let score = 0
        for (const t of terms) {
          const tf = this.freqs[i].get(t) || 0
          if (tf) score += (this.idf(t) * tf * (this.k1 + 1)) / (tf + norm)
        }
        return { ...doc, score, index: i }
      })
      .filter((d) => d.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
  }

  /** Share of the question's meaning (IDF-weighted terms) that a section contains. */
  coverage(query, index) {
    const f = this.freqs[index]
    // "169.254" should also match "169.254.x.x"
    const partial = (t) => /^\d+\.\d/.test(t) && [...f.keys()].some((k) => k.startsWith(`${t}.`))
    const has = (t) => f.has(t) || partial(t) || f.has(`${t}s`) || (t.endsWith('s') && f.has(t.slice(0, -1)))
    let hit = 0, all = 0
    for (const t of new Set(tokenize(query))) {
      const w = this.idf(t)
      all += w
      if (has(t)) hit += w
    }
    return all ? hit / all : 0
  }
}

const words = (s) => s.split(/\s+/).filter(Boolean).length

/**
 * Lines ({ text, size }) of one page -> sections that keep a heading with its body.
 * Headings are lines set larger than the body text. Long sections are split at line ends.
 */
export function pageSections(lines, { source, page, bodySize, maxWords = 220 }) {
  const out = []
  let heading = '', body = []
  const flush = () => {
    let part = [], count = 0
    const emit = () => {
      if (words(part.join(' ')) >= 6) out.push({ source, page, heading, body: part.join('\n'), text: `${heading}\n${part.join('\n')}` })
      part = []
      count = 0
    }
    for (const l of body) {
      if (count && count + words(l) > maxWords) emit()
      part.push(l)
      count += words(l)
    }
    emit()
    body = []
  }
  for (const l of lines) {
    if (l.size > bodySize * 1.12 && l.text.length < 120) {
      if (body.length) { flush(); heading = l.text }
      else heading = heading ? `${heading} · ${l.text}` : l.text
    } else body.push(l.text)
  }
  flush()
  return out
}

export const MIN_COVERAGE = 0.5

/** Best sections for a question, or [] when the manual does not cover it. */
export function retrieve(index, question, topK = 3) {
  const hits = index.search(question, 8)
    .map((h) => ({ ...h, coverage: index.coverage(question, h.index) }))
    .filter((h) => h.coverage >= MIN_COVERAGE)
  const best = hits[0]?.score || 0
  return hits.filter((h) => h.score >= best * 0.6).slice(0, topK)
}
