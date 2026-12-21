import { useEffect, useRef } from 'react'

/**
 * A quiet, light "neural field": drifting nodes that link when close and lean gently
 * toward the pointer. Pauses off-screen and when the tab is hidden; renders one
 * static frame under prefers-reduced-motion.
 */
export default function NeuralField({ className = '', density = 0.00009 }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, dpr = 1, nodes = [], raf = 0, visible = true
    const pointer = { x: -9999, y: -9999 }
    const COLORS = ['59,108,246', '139,124,246', '43,184,214']

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width; h = r.height
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.max(18, Math.min(70, Math.round(w * h * density)))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.6 + 0.9,
        c: COLORS[Math.floor(Math.random() * COLORS.length)],
      }))
    }

    const LINK = 130
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const n of nodes) {
        if (!reduce) {
          const dx = pointer.x - n.x, dy = pointer.y - n.y
          const d2 = dx * dx + dy * dy
          if (d2 < 160 * 160) { n.vx += dx * 0.000012; n.vy += dy * 0.000012 }
          n.vx *= 0.995; n.vy *= 0.995
          n.x += n.vx; n.y += n.vy
          if (n.x < -10) n.x = w + 10; if (n.x > w + 10) n.x = -10
          if (n.y < -10) n.y = h + 10; if (n.y > h + 10) n.y = -10
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j]
          const dx = a.x - b.x, dy = a.y - b.y
          const d = Math.hypot(dx, dy)
          if (d < LINK) {
            ctx.strokeStyle = `rgba(${a.c},${0.16 * (1 - d / LINK)})`
            ctx.lineWidth = 1
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
          }
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = `rgba(${n.c},0.55)`
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill()
      }
      if (!reduce && visible) raf = requestAnimationFrame(draw)
    }

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top
    }
    const io = new IntersectionObserver(([entry]) => {
      const was = visible
      visible = entry.isIntersecting && !document.hidden
      if (visible && !was && !reduce) raf = requestAnimationFrame(draw)
    })
    const onVis = () => {
      const was = visible
      visible = !document.hidden
      if (visible && !was && !reduce) raf = requestAnimationFrame(draw)
    }

    const onResize = () => { resize(); if (reduce) draw() }
    resize(); draw()
    io.observe(canvas)
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [density])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
