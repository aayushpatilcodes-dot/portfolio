import { useEffect, useState } from 'react'

/** useState that survives a reload. Falls back to memory when storage is unavailable or invalid. */
export function useStored(key, initial, valid) {
  const [value, setValue] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem(key))
      if (v && valid(v)) return v
    } catch { /* use the initial value */ }
    return initial()
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode or full */ }
  }, [key, value])
  return [value, setValue]
}

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
