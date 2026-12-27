import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import {
  LoaderSpinnerIcon,
  PRELOADER_OFFICE_DOTS,
  PRELOADER_WORLD_DOTS,
  UnitedCarriersMonogram,
} from '../icons/UnitedCarriersSvgs'
import { UC_IMAGES } from '../../data/unitedCarriersAssets'
import { PRELOADER_COUNTRIES, PRELOADER_SERVICES } from '../../data/unitedCarriersContent'
import { useLenis } from './SmoothScrollProvider'

gsap.registerPlugin(CustomEase)

interface PreloaderProps {
  onHeroStart: () => void
  onDone: () => void
  triggerKey?: number
}

const SESSION_KEY = 'uc_isLoaded'

/**
 * Dual-mode preloader matching unitedcarriers.com:
 * - First visit: full-viewport 16-col grid with dotted map + SVG pins, 9-country ticker,
 *   6-service ticker, spinning 6-dot icon, and 0 -> 100 counter using exact fakeLoading CustomEase.
 * - Return visit / replay: centered UC monogram with staggered exploding concentric rings.
 */
export const Preloader: React.FC<PreloaderProps> = ({ onHeroStart, onDone, triggerKey = 0 }) => {
  const rootRef = useRef<HTMLDivElement>(null)
  const countriesListRef = useRef<HTMLDivElement>(null)
  const servicesListRef = useRef<HTMLDivElement>(null)
  const spinnerRef = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(0)
  const [active, setActive] = useState(true)
  const [mode, setMode] = useState<'home' | 'page'>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === 'true' ? 'page' : 'home'
    } catch {
      return 'home'
    }
  })
  const { stop, start } = useLenis()

  useEffect(() => {
    if (triggerKey > 0) {
      setMode('home')
    }
  }, [triggerKey])

  useEffect(() => {
    setActive(true)
    setCount(0)
    stop()

    const fakeEase = CustomEase.create(
      'fakeLoading',
      'M0,0 L0.1,0.3 L0.35,0.4 L0.45,0.65 L0.6,0.7 L0.8,0.8 L0.85,0.95 L1,1',
    )

    const ctx = gsap.context(() => {
      const root = rootRef.current
      if (!root) return

      if (mode === 'page') {
        const logo = root.querySelector('.uc-lp-logo')
        const rings = root.querySelectorAll('.uc-lp-ring')
        const masks = root.querySelectorAll('.uc-lp-mask')
        const tl = gsap.timeline({
          onComplete: () => {
            setActive(false)
            start()
            onDone()
          },
        })
        tl.fromTo(logo, { scale: 1.15, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'power2.out' })
          .fromTo(
            rings,
            { scale: 0.6, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, duration: 0.85, ease: 'back.out(2)', stagger: 0.08 },
            0,
          )
          .call(() => onHeroStart(), [], 0.65)
          .to(logo, { scale: 0.8, autoAlpha: 0, duration: 0.45, ease: 'circ.inOut' }, 0.72)
          .to(
            rings,
            { scale: 3, filter: 'blur(6px)', autoAlpha: 0, duration: 0.58, ease: 'circ.inOut', stagger: 0.05 },
            0.72,
          )
          .to(masks, { scale: 1.6, autoAlpha: 0, duration: 0.55, ease: 'circ.inOut', stagger: 0.14 }, 0.75)
          .to(root, { autoAlpha: 0, duration: 0.35, ease: 'power2.inOut' }, 1.05)
        return
      }

      // First visit master timeline
      const mapEl = root.querySelector('.uc-loader-map')
      const leftEl = root.querySelector('.uc-loader-left')
      const rightEl = root.querySelector('.uc-loader-right')
      const dots = root.querySelectorAll('.uc-loader-dot')
      const counter = { val: 0 }

      const tl = gsap.timeline({
        onComplete: () => {
          try {
            sessionStorage.setItem(SESSION_KEY, 'true')
          } catch {
            // ignore storage errors
          }
          setActive(false)
          start()
          onDone()
        },
      })

      tl.fromTo([mapEl, leftEl, rightEl], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: 'power3.inOut' }, 0)
        .fromTo(spinnerRef.current, { rotation: 0 }, { rotation: 720, duration: 2.3, ease: 'linear' }, 0)
        .fromTo(
          dots,
          { scale: 0, transformOrigin: 'center center' },
          { scale: 1, duration: 0.48, ease: 'power2.out', stagger: { amount: 0.55, from: 'random' } },
          0.25,
        )
        .to(
          counter,
          {
            val: 100,
            duration: 1.8,
            ease: fakeEase,
            onUpdate: () => setCount(Math.round(counter.val)),
          },
          0.3,
        )

      // Vertically scroll both tickers smoothly alongside counter
      if (countriesListRef.current) {
        tl.fromTo(
          countriesListRef.current,
          { yPercent: 0 },
          { yPercent: -50, duration: 1.85, ease: fakeEase },
          0.3,
        )
      }
      if (servicesListRef.current) {
        tl.fromTo(
          servicesListRef.current,
          { yPercent: 0 },
          { yPercent: -50, duration: 1.85, ease: fakeEase },
          0.3,
        )
      }

      // Trigger Hero entrance 1.0s before preloader finishes
      tl.call(() => onHeroStart(), [], 1.65)

      // Exit fade
      tl.to(
        root.querySelectorAll('.uc-loader-exit-item'),
        { yPercent: 100, autoAlpha: 0, duration: 0.35, stagger: 0.03, ease: 'power2.in' },
        2.05,
      )
        .to([mapEl, leftEl, rightEl], { autoAlpha: 0, duration: 0.35, ease: 'power2.inOut' }, 2.1)
        .to(root, { autoAlpha: 0, duration: 0.45, ease: 'power2.inOut' }, 2.2)
    }, rootRef)

    return () => {
      ctx.revert()
      start()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerKey, mode])

  if (!active) return null

  if (mode === 'page') {
    return (
      <div
        ref={rootRef}
        className="fixed inset-0 z-[999] flex items-center justify-center bg-[#FFFFFF] text-[#111111]"
        role="status"
        aria-label="Loading United Carriers"
      >
        <div className="uc-lp-mask pointer-events-none absolute inset-0 bg-[#FFFFFF]" />
        {[18, 28, 38, 48].map((sz) => (
          <div
            key={sz}
            className="uc-lp-ring pointer-events-none absolute rounded-full border border-[#111111]/12"
            style={{ width: `${sz}vmin`, height: `${sz}vmin` }}
          />
        ))}
        <div className="uc-lp-logo relative z-10 text-[#111111]">
          <UnitedCarriersMonogram className="h-8 w-auto" />
        </div>
      </div>
    )
  }

  const countriesLooped = [...PRELOADER_COUNTRIES, ...PRELOADER_COUNTRIES]
  const servicesLooped = [...PRELOADER_SERVICES, ...PRELOADER_SERVICES]

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[999] flex items-center justify-center overflow-hidden bg-[#FFFFFF] text-[#111111]"
      style={{ contain: 'layout paint', isolation: 'isolate' }}
      role="status"
      aria-label="Loading United Carriers"
    >
      <div className="grid h-full w-full grid-cols-4 items-stretch gap-4 px-5 py-8 sm:px-10 md:grid-cols-8 lg:grid-cols-16 lg:gap-5">
        {/* Left Column: Wordmark + Countries Ticker */}
        <div className="uc-loader-left col-span-2 flex flex-col justify-between md:col-span-2 lg:col-span-4">
          <div className="uc-loader-exit-item">
            <img src={UC_IMAGES.logoSvg} alt="United Carriers" className="h-[18px] w-auto" />
          </div>

          <div className="overflow-hidden h-[156px] hidden sm:block">
            <div ref={countriesListRef} className="flex flex-col">
              {countriesLooped.map((c, idx) => (
                <div
                  key={`${c}-${idx}`}
                  className="uc-loader-exit-item py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111]/65"
                >
                  {c}
                </div>
              ))}
            </div>
          </div>

          <div className="uc-loader-exit-item font-mono text-[10px] uppercase tracking-[0.08em] text-[#111111]/45">
            One Operator
          </div>
        </div>

        {/* Center Map with Exact Office + Worldwide Dots */}
        <div className="uc-loader-map col-span-4 hidden items-center justify-center md:col-span-4 md:flex lg:col-span-8">
          <div className="relative w-full max-w-[640px]">
            <img
              src={UC_IMAGES.preloaderMap}
              alt="World map composed of small black dots"
              className="w-full h-auto opacity-85"
            />
            <svg
              viewBox="0 0 606 311"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full text-[#FF5500]"
            >
              {PRELOADER_OFFICE_DOTS.map((d, i) => (
                <circle
                  key={`off-${i}`}
                  className="uc-loader-dot"
                  cx={d.cx}
                  cy={d.cy}
                  r={d.r}
                  fill="#FF5500"
                />
              ))}
            </svg>
            <svg
              viewBox="0 0 606 311"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full text-[#111111]"
            >
              {PRELOADER_WORLD_DOTS.map((d, i) => (
                <circle
                  key={`wd-${i}`}
                  className="uc-loader-dot"
                  cx={d.cx}
                  cy={d.cy}
                  r="3"
                  fill="currentColor"
                  fillOpacity="0.45"
                />
              ))}
            </svg>
          </div>
        </div>

        {/* Right Column: Spinning 6-dot Icon + Counter + Services Ticker */}
        <div className="uc-loader-right col-span-2 flex flex-col items-end justify-between text-right md:col-span-2 lg:col-span-4">
          <div className="uc-loader-exit-item flex items-center gap-2.5">
            <div ref={spinnerRef} className="text-[#111111]">
              <LoaderSpinnerIcon className="h-4 w-4" />
            </div>
            <span className="font-mono text-sm tabular-nums text-[#111111]">
              {String(count).padStart(2, '0')}
            </span>
          </div>

          <div className="overflow-hidden h-[156px] hidden sm:block">
            <div ref={servicesListRef} className="flex flex-col">
              {servicesLooped.map((s, idx) => (
                <div
                  key={`${s}-${idx}`}
                  className="uc-loader-exit-item py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111]/65"
                >
                  {s}
                </div>
              ))}
            </div>
          </div>

          <div className="uc-loader-exit-item font-mono text-[10px] uppercase tracking-[0.08em] text-[#111111]/45">
            Every Leg of the Journey
          </div>
        </div>
      </div>
    </div>
  )
}
