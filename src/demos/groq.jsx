import { useState } from 'react'

const DEFAULT_MODEL = 'llama-3.3-70b-versatile'

/** Optional: a visitor can use their own Groq key. It lives in component state only. */
export function useGroq() {
  const [key, setKey] = useState('')
  const [model, setModel] = useState(DEFAULT_MODEL)
  return { key: key.trim(), model: model.trim() || DEFAULT_MODEL, rawKey: key, rawModel: model, setKey, setModel }
}

export function GroqSettings({ groq, purpose }) {
  return (
    <details className="card rounded-2xl! p-4 text-sm">
      <summary className="cursor-pointer font-semibold text-ink">{groq.key ? 'Using Llama on Groq' : 'Use the LLM version (your Groq key)'}</summary>
      <p className="mt-2 text-slate">{purpose} The key is kept in this tab only, is never saved, and is sent only to api.groq.com.</p>
      <label className="mt-3 block font-medium text-ink">Groq API key
        <input type="password" autoComplete="off" className="input mt-1 py-2!" placeholder="gsk_…" value={groq.rawKey} onChange={(e) => groq.setKey(e.target.value)} />
      </label>
      <label className="mt-3 block font-medium text-ink">Model
        <input className="input mt-1 py-2!" value={groq.rawModel} onChange={(e) => groq.setModel(e.target.value)} />
      </label>
    </details>
  )
}

export async function askGroq({ key, model }, system, user, json = false) {
  let res
  try {
    res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        ...(json && { response_format: { type: 'json_object' } }),
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      }),
    })
  } catch {
    throw new Error('Groq could not be reached.')
  }
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(`Groq: ${body?.error?.message || `HTTP ${res.status}`}`)
  const text = body?.choices?.[0]?.message?.content?.trim()
  if (!text) throw new Error('Groq returned an empty answer.')
  return text
}
