import React, { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  EXACT_CTA_HTML,
  EXACT_FAQ_HTML,
  EXACT_HERO_HTML,
  EXACT_INS_HTML,
  EXACT_INTRO_HTML,
  EXACT_PARTNERS_HTML,
  EXACT_SERVICE_HTML,
  EXACT_TESTI_HTML,
  EXACT_WHY_HTML,
} from '../data/exactMarkup'
import { initExactHome, type ExactHomeController } from '../controllers/initExactHome'
import { useLenis } from '../components/motion/SmoothScrollProvider'

interface HomePageProps {
  heroReady?: boolean
}

export const HomePage: React.FC<HomePageProps> = ({ heroReady = false }) => {
  const rootRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<ExactHomeController | null>(null)
  const navigate = useNavigate()
  const { resize } = useLenis()

  const html = useMemo(
    () =>
      (
        EXACT_HERO_HTML +
        EXACT_INTRO_HTML +
        EXACT_SERVICE_HTML +
        EXACT_WHY_HTML +
        EXACT_TESTI_HTML +
        EXACT_PARTNERS_HTML +
        EXACT_INS_HTML +
        EXACT_FAQ_HTML +
        EXACT_CTA_HTML
      ).replaceAll('src="/images/', `src="${import.meta.env.BASE_URL}images/`),
    [],
  )

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest('a')
      if (!a) return
      const href = a.getAttribute('href')
      if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) {
        return
      }
      e.preventDefault()
      navigate(href)
    }
    el.addEventListener('click', onClick)

    const ctrl = initExactHome(el, { resizeLenis: resize })
    controllerRef.current = ctrl
    if (heroReady) {
      ctrl.playHeroOnce()
    }

    return () => {
      el.removeEventListener('click', onClick)
      ctrl.destroy()
      controllerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, resize])

  useEffect(() => {
    if (heroReady) {
      controllerRef.current?.playHeroOnce()
    }
  }, [heroReady])

  return (
    <div
      ref={rootRef}
      className="home-exact-root"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
