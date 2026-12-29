import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import { pageSections } from './rag'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export async function readPdf(data, source, onPage) {
  const task = pdfjs.getDocument({ data })
  try {
    const doc = await task.promise
    const pages = []
    const sizes = new Map()
    for (let n = 1; n <= doc.numPages; n++) {
      onPage?.(n, doc.numPages)
      const { items } = await (await doc.getPage(n)).getTextContent()
      const lines = []
      let line = null
      for (const it of items) {
        if (!it.str) { if (it.hasEOL) line = null; continue }
        const y = it.transform[5], size = Math.hypot(it.transform[2], it.transform[3])
        if (!line || Math.abs(line.y - y) > size * 0.5) { line = { text: '', y, size }; lines.push(line) }
        line.text += it.str
        line.size = Math.max(line.size, size)
        const k = Math.round(size * 2) / 2
        sizes.set(k, (sizes.get(k) || 0) + it.str.length)
        if (it.hasEOL) line = null
      }
      pages.push(lines.map((l) => ({ ...l, text: l.text.replace(/\s+/g, ' ').trim() })).filter((l) => l.text))
    }
    const bodySize = [...sizes].sort((a, b) => b[1] - a[1])[0]?.[0] || 10
    return { pages: doc.numPages, sections: pages.flatMap((lines, i) => pageSections(lines, { source, page: i + 1, bodySize })) }
  } finally {
    task.destroy()
  }
}
