import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import Lenis, { type VirtualScrollData } from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'

gsap.registerPlugin(ScrollTrigger, CustomEase)

declare global {
  interface Window {
    __ucLenis?: Lenis | null
  }
}

interface SmoothScrollContextValue {
  lenis: Lenis | null
  scrollProgressRef: React.MutableRefObject<number>
  stop: () => void
  start: () => void
  resize: () => void
  scrollTo: (target: number | string | HTMLElement, options?: { immediate?: boolean; offset?: number }) => void
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lenis: null,
  scrollProgressRef: { current: 0 },
  stop: () => {},
  start: () => {},
  resize: () => {},
  scrollTo: () => {},
})

export const useLenis = () => useContext(SmoothScrollContext)

export const SmoothScrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const lenisRef = useRef<Lenis | null>(null)
  const scrollProgressRef = useRef(0)
  const zonesRef = useRef<Array<{ start: number; end: number }>>([])
  const refreshZonesRef = useRef<() => void>(() => {})
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null)

  useEffect(() => {
    const refreshZones = () => {
      const vh = Math.max(400, window.innerHeight || 800)
      const sy = window.scrollY || 0
      const next: Array<{ start: number; end: number }> = []

      const service = document.querySelector('.home-service') as HTMLElement | null
      if (service) {
        const r = service.getBoundingClientRect()
        next.push({ start: Math.max(0, r.top + sy - vh * 0.25), end: r.bottom + sy })
      }

      const why = document.querySelector('.home-why-wrap') as HTMLElement | null
      if (why) {
        const r = why.getBoundingClientRect()
        next.push({ start: Math.max(0, r.top + sy), end: r.bottom + sy })
      }

      const testi = document.querySelector('.home-testi') as HTMLElement | null
      if (testi) {
        const r = testi.getBoundingClientRect()
        next.push({ start: Math.max(0, r.top + sy), end: r.top + sy + vh * 1.95 })
      }

      zonesRef.current = next
    }
    refreshZonesRef.current = refreshZones

    const isInsideCinematicZone = (y: number): boolean => {
      const zones = zonesRef.current
      for (let i = 0; i < zones.length; i++) {
        if (y >= zones[i].start && y <= zones[i].end) return true
      }
      return false
    }

    let lenisRefLocal: Lenis | null = null
    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.85,
      syncTouch: true,
      syncTouchLerp: 0.08,
      touchInertiaExponent: 1.42,
      touchMultiplier: 1.0,
      smoothKeyboard: true,
      allowNestedScroll: true,
      autoRaf: false,
      virtualScroll: (data: VirtualScrollData) => {
        const inst = lenisRefLocal
        if (!inst) return true
        const vh = Math.max(400, window.innerHeight || 800)
        const cur = inst.animatedScroll
        const isTouch = data.event.type.includes('touch')
        const isTouchEnd = data.event.type === 'touchend'
        const projected = inst.targetScroll + data.deltaY
        const isCinematic =
          isInsideCinematicZone(cur) ||
          isInsideCinematicZone(projected) ||
          isInsideCinematicZone((cur + projected) * 0.5)

        if (isTouchEnd) {
          // Cap touch fling inertia velocity so fast mobile/tablet swipes glide through animations instead of skipping them
          const maxVel = isCinematic ? 42 : 80
          if (Math.abs(inst.velocity) > maxVel) {
            inst.velocity = Math.sign(inst.velocity) * maxVel
          }
          return true
        }

        if (data.deltaY !== 0) {
          // Softly compress huge single-event wheel/trackpad/keyboard bursts
          const maxEventDelta = isCinematic ? (isTouch ? 85 : 90) : (isTouch ? 130 : 180)
          const scale = isCinematic && !isTouch ? 0.78 : 1.0
          let d = data.deltaY * scale
          if (Math.abs(d) > maxEventDelta) {
            d = Math.sign(d) * (maxEventDelta + Math.sqrt(Math.abs(d) - maxEventDelta) * 2.5)
          }

          // Cap lookahead (targetScroll - animatedScroll) so frantic scrolling glides steadily (~1.9 vh/s)
          // through every major animation while keeping normal gentle scrolling 100% untouched
          if (!isTouch) {
            const maxAhead = vh * (isCinematic ? 0.42 : 1.35)
            const currentAhead = inst.targetScroll - cur
            const nextAhead = currentAhead + d
            if (Math.sign(d) === Math.sign(nextAhead) && Math.abs(nextAhead) > maxAhead) {
              const allowed = Math.max(0, maxAhead - Math.abs(currentAhead))
              d = Math.sign(d) * Math.min(Math.abs(d), allowed)
            }
          }
          data.deltaY = d
        }
        return true
      },
    })
    lenisRefLocal = lenis

    lenisRef.current = lenis
    window.__ucLenis = lenis
    setLenisInstance(lenis)

    refreshZones()
    const settleTimer = window.setTimeout(refreshZones, 550)
    ScrollTrigger.addEventListener('refresh', refreshZones)
    window.addEventListener('resize', refreshZones)

    const onScroll = (e: Lenis) => {
      ScrollTrigger.update()
      const max = Math.max(1, e.limit || document.documentElement.scrollHeight - window.innerHeight)
      scrollProgressRef.current = Math.min(1, Math.max(0, (e.scroll || 0) / max))
    }

    lenis.on('scroll', onScroll)

    const update = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    return () => {
      window.clearTimeout(settleTimer)
      ScrollTrigger.removeEventListener('refresh', refreshZones)
      window.removeEventListener('resize', refreshZones)
      refreshZonesRef.current = () => {}
      gsap.ticker.remove(update)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      lenisRef.current = null
      window.__ucLenis = null
      setLenisInstance(null)
    }
  }, [])

  const stop = useCallback(() => {
    lenisRef.current?.stop()
  }, [])

  const start = useCallback(() => {
    lenisRef.current?.start()
  }, [])

  const resize = useCallback(() => {
    lenisRef.current?.resize()
    ScrollTrigger.refresh()
    refreshZonesRef.current()
  }, [])

  const scrollTo = useCallback(
    (target: number | string | HTMLElement, options?: { immediate?: boolean; offset?: number }) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, {
          immediate: options?.immediate ?? false,
          offset: options?.offset ?? 0,
        })
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: options?.immediate ? 'auto' : 'smooth' })
      }
    },
    [],
  )

  return (
    <SmoothScrollContext.Provider
      value={{
        lenis: lenisInstance,
        scrollProgressRef,
        stop,
        start,
        resize,
        scrollTo,
      }}
    >
      {children}
    </SmoothScrollContext.Provider>
  )
}
