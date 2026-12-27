import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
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
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null)

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
      autoRaf: false,
    })

    lenisRef.current = lenis
    window.__ucLenis = lenis
    setLenisInstance(lenis)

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
