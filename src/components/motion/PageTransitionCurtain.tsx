import React, { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'

export const PageTransitionCurtain: React.FC = () => {
  const { pathname } = useLocation()
  const isFirst = useRef(true)
  const overlayRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      return
    }
    const overlay = overlayRef.current
    const ring = ringRef.current
    if (!overlay || !ring) return

    const tl = gsap.timeline()
    tl.set(overlay, {
      pointerEvents: 'none',
      autoAlpha: 1,
      clipPath: 'circle(0% at 50% 50%)',
    })
      .set(ring, { scale: 0.4, autoAlpha: 0.7 })
      .to(overlay, {
        clipPath: 'circle(100% at 50% 50%)',
        duration: 0.24,
        ease: 'circ.inOut',
      })
      .to(ring, { scale: 2.2, autoAlpha: 0, duration: 0.42, ease: 'power2.out' }, 0)
      .to(overlay, {
        autoAlpha: 0,
        duration: 0.34,
        ease: 'power2.out',
      })

    return () => {
      tl.kill()
    }
  }, [pathname])

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-[#111111] opacity-0"
    >
      <div
        ref={ringRef}
        className="h-[34vmax] w-[34vmax] rounded-full border border-[#FF5500]/60"
      />
    </div>
  )
}
