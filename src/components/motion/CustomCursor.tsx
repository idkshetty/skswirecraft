import React, { useEffect, useRef, useState } from 'react'
import { useLenis } from './SmoothScrollProvider'

/**
 * Exact United Carriers custom cursor (desktop >991px):
 * - Circular ring with SVG stroke-dashoffset synced to Lenis scroll progress.
 * - Soft fading trail dots following pointer velocity.
 * - Context modes via [data-cursor]: "drag" (Hero 3D globe), "hidden", or link expansion.
 */
export const CustomCursor: React.FC = () => {
  const { scrollProgressRef } = useLenis()
  const mainRef = useRef<HTMLDivElement>(null)
  const circleRef = useRef<SVGCircleElement>(null)
  const trailRefs = useRef<(HTMLDivElement | null)[]>([])
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState<'default' | 'drag' | 'link' | 'hidden'>('default')
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    const ok = window.matchMedia('(pointer: fine)').matches && window.innerWidth > 991
    if (!ok) return
    setEnabled(true)

    let tx = -120
    let ty = -120
    let cx = -120
    let cy = -120
    const trails = Array.from({ length: 5 }, () => ({ x: -120, y: -120 }))
    let rafId = 0

    const circumference = 2 * Math.PI * 19

    const onMove = (e: MouseEvent) => {
      tx = e.clientX
      ty = e.clientY
      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
      const cursorHost = el?.closest('[data-cursor]') as HTMLElement | null
      const cursorVal = cursorHost?.getAttribute('data-cursor')
      if (cursorVal === 'drag') {
        setMode('drag')
      } else if (cursorVal === 'hidden') {
        setMode('hidden')
      } else if (el?.closest('a, button, input, select, textarea, [role="button"], [role="tab"]')) {
        setMode('link')
      } else {
        setMode('default')
      }
    }

    const onDown = () => setDragging(true)
    const onUp = () => setDragging(false)

    const tick = () => {
      rafId = requestAnimationFrame(tick)
      cx += (tx - cx) * 0.22
      cy += (ty - cy) * 0.22
      if (mainRef.current) {
        mainRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`
      }
      if (circleRef.current) {
        const p = scrollProgressRef.current
        circleRef.current.style.strokeDashoffset = `${circumference * (1 - p)}`
      }
      let prevX = cx
      let prevY = cy
      for (let i = 0; i < trails.length; i++) {
        trails[i].x += (prevX - trails[i].x) * 0.34
        trails[i].y += (prevY - trails[i].y) * 0.34
        prevX = trails[i].x
        prevY = trails[i].y
        const node = trailRefs.current[i]
        if (node) {
          node.style.transform = `translate3d(${trails[i].x}px, ${trails[i].y}px, 0) translate(-50%, -50%)`
        }
      }
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [scrollProgressRef])

  if (!enabled) return null

  const circumference = 2 * Math.PI * 19
  const isDrag = mode === 'drag'
  const isHidden = mode === 'hidden'
  const isLink = mode === 'link'

  return (
    <>
      {trailRefs.current.length >= 0 &&
        [0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            ref={(el) => {
              trailRefs.current[idx] = el
            }}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-[9980] hidden rounded-full bg-white mix-blend-difference lg:block"
            style={{
              width: Math.max(2, 6 - idx),
              height: Math.max(2, 6 - idx),
              opacity: isHidden || isDrag ? 0 : 0.24 - idx * 0.04,
            }}
          />
        ))}

      <div
        ref={mainRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9990] hidden items-center justify-center mix-blend-difference transition-opacity duration-200 will-change-transform lg:flex"
        style={{ opacity: isHidden ? 0 : 1 }}
      >
        {isDrag ? (
          <div
            className={`flex items-center justify-center rounded-full border border-white bg-white/10 font-mono text-[9px] uppercase tracking-[0.14em] text-white transition-transform duration-200 ${
              dragging ? 'h-14 w-14 scale-90' : 'h-16 w-16 scale-100'
            }`}
          >
            {dragging ? 'SPIN' : 'DRAG'}
          </div>
        ) : (
          <div
            className="relative flex items-center justify-center transition-transform duration-200"
            style={{ transform: isLink ? 'scale(1.32)' : 'scale(1)' }}
          >
            <svg width="42" height="42" viewBox="0 0 42 42" className="-rotate-90">
              <circle
                cx="21"
                cy="21"
                r="19"
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="1"
              />
              <circle
                ref={circleRef}
                cx="21"
                cy="21"
                r="19"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.25"
                strokeDasharray={circumference}
                strokeDashoffset={circumference}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute h-[3px] w-[3px] rounded-full bg-white" />
          </div>
        )}
      </div>
    </>
  )
}
