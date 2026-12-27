import React, { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { EXACT_LOADER_HTML } from '../data/exactMarkup'
import { useLenis } from './motion/SmoothScrollProvider'

gsap.registerPlugin(CustomEase)

interface ExactPreloaderProps {
  onHeroStart: () => void
  onDone: () => void
  triggerKey?: number
}

const SESSION_KEY = 'sks_isLoaded'

export const ExactPreloader: React.FC<ExactPreloaderProps> = ({
  onHeroStart,
  onDone,
  triggerKey = 0,
}) => {
  const hostRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const { stop, start } = useLenis()
  const loaderHtml = useMemo(
    () => EXACT_LOADER_HTML.replaceAll('src="/images/', `src="${import.meta.env.BASE_URL}images/`),
    [],
  )

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    setVisible(true)
    stop()

    const isReturnVisit = (() => {
      if (triggerKey > 0) return false
      try {
        return sessionStorage.getItem(SESSION_KEY) === 'true'
      } catch {
        return false
      }
    })()

    const loaderEl = host.querySelector('.loader') as HTMLElement | null
    if (!loaderEl) {
      onHeroStart()
      onDone()
      start()
      setVisible(false)
      return
    }

    const headerEl = document.querySelector('.header')
    headerEl?.classList.add('on-loader')

    const fakeLoading = CustomEase.create(
      'fakeLoading',
      'M0,0 L0.1,0.3 L0.35,0.4 L0.45,0.65 L0.6,0.7 L0.8,0.8 L0.85,0.95 L1,1',
    )

    const ctx = gsap.context(() => {
      const loaderHome = loaderEl.querySelector('.loader-home') as HTMLElement | null
      const loaderPage = loaderEl.querySelector('.loader-page') as HTMLElement | null

      if (isReturnVisit && loaderPage) {
        if (loaderHome) gsap.set(loaderHome, { display: 'none' })
        gsap.set(loaderPage, { display: 'flex', autoAlpha: 1 })
        const logo = loaderPage.querySelector('.loader-page-logo')
        const circs = loaderPage.querySelectorAll('.loader-circ')
        const masks = loaderPage.querySelectorAll('.loader-bg-mask')

        const tl = gsap.timeline({
          onComplete: () => {
            headerEl?.classList.remove('on-loader')
            start()
            setVisible(false)
            onDone()
          },
        })
        tl.fromTo(logo, { scale: 1.15, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4 })
          .fromTo(circs, { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.85, ease: 'back.out(2)', stagger: 0.08 }, 0)
          .call(() => onHeroStart(), [], 0.65)
          .to(logo, { scale: 0.8, autoAlpha: 0, duration: 0.45, ease: 'circ.inOut' }, 0.72)
          .to(circs, { scale: 3, filter: 'blur(6px)', autoAlpha: 0, duration: 0.58, ease: 'circ.inOut', stagger: 0.04 }, 0.72)
          .to(masks, { width: '135vmax', height: '135vmax', duration: 0.58, ease: 'circ.inOut', stagger: 0.14 }, 0.72)
          .to(loaderEl, { autoAlpha: 0, duration: 0.35, ease: 'power2.inOut' }, 1.05)
        return
      }

      // First visit: exact United Carriers map + countries + services + 0->100 counter
      if (loaderPage) gsap.set(loaderPage, { display: 'none' })
      if (loaderHome) gsap.set(loaderHome, { display: 'block', autoAlpha: 1 })

      const mapEl = loaderEl.querySelector('.loader-map')
      const logoEl = loaderEl.querySelector('.loader-logo')
      const progressEl = loaderEl.querySelector('.loader-progress')
      const progressIc = loaderEl.querySelector('.loader-progress-ic')
      const countEl = loaderEl.querySelector('.loader-progress-count')
      const mapDots = loaderEl.querySelectorAll('.loader-map-dot circle, .loader-map-dot path')
      const leftEl = loaderEl.querySelector('.loader-left')
      const rightEl = loaderEl.querySelector('.loader-right')
      const countriesList = loaderEl.querySelector('.loader-countries-list') as HTMLElement | null
      const servicesList = loaderEl.querySelector('.loader-service-list') as HTMLElement | null

      // Ensure visible ticker cloning
      if (countriesList && countriesList.children.length <= 9) {
        const kids = Array.from(countriesList.children)
        kids.forEach((k) => countriesList.appendChild(k.cloneNode(true)))
      }
      if (servicesList && servicesList.children.length <= 6) {
        const kids = Array.from(servicesList.children)
        kids.forEach((k) => servicesList.appendChild(k.cloneNode(true)))
      }

      const counter = { val: 0 }
      const tl = gsap.timeline({
        onComplete: () => {
          try {
            sessionStorage.setItem(SESSION_KEY, 'true')
          } catch {
            // ignore
          }
          headerEl?.classList.remove('on-loader')
          start()
          setVisible(false)
          onDone()
        },
      })

      tl.fromTo([mapEl, logoEl, progressEl], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.75, ease: 'power3.inOut' }, 0)
        .fromTo(progressIc, { rotation: 0 }, { rotation: 720, duration: 2.3, ease: 'linear' }, 0)
        .fromTo(mapDots, { scale: 0, transformOrigin: 'center center' }, { scale: 1, duration: 0.45, ease: 'power2.out', stagger: { amount: 0.5, from: 'random' } }, 0.3)
        .to(
          counter,
          {
            val: 100,
            duration: 1.75,
            ease: fakeLoading,
            onUpdate: () => {
              if (countEl) countEl.textContent = String(Math.round(counter.val))
            },
          },
          0.35,
        )

      if (countriesList) {
        tl.fromTo(countriesList, { yPercent: 0 }, { yPercent: -50, duration: 1.8, ease: fakeLoading }, 0.35)
      }
      if (servicesList) {
        tl.fromTo(servicesList, { yPercent: 0 }, { yPercent: -50, duration: 1.8, ease: fakeLoading }, 0.35)
      }

      // Trigger Hero entrance just before fade out
      tl.call(() => {
        headerEl?.classList.remove('on-loader')
        onHeroStart()
      }, [], 1.75)

      tl.to([mapEl, leftEl, rightEl], { autoAlpha: 0, duration: 0.38, ease: 'power2.inOut' }, 2.1)
        .to(loaderEl, { autoAlpha: 0, duration: 0.45, ease: 'power2.inOut' }, 2.2)
    }, hostRef)

    return () => {
      ctx.revert()
      headerEl?.classList.remove('on-loader')
      start()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerKey])

  if (!visible) return null

  return (
    <div
      ref={hostRef}
      className="uc-preloader-host"
      dangerouslySetInnerHTML={{ __html: loaderHtml }}
    />
  )
}
