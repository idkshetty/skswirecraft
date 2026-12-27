import React, { useEffect, useMemo, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { EXACT_HEADER_HTML } from '../data/exactMarkup'
import { useCart } from '../context/CartContext'
import { useLenis } from './motion/SmoothScrollProvider'

export const ExactHeader: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { totalCount, openCart } = useCart()
  const { lenis } = useLenis()
  const menuOpenRef = useRef(false)
  const openScrollYRef = useRef(0)
  const lastYRef = useRef(0)
  const headerHtml = useMemo(
    () => EXACT_HEADER_HTML.replaceAll('src="/images/', `src="${import.meta.env.BASE_URL}images/`),
    [],
  )

  // Sync cart quantity badge inside verbatim header DOM
  useEffect(() => {
    const qtyEl = hostRef.current?.querySelector('.header-cart-quantity')
    if (qtyEl) qtyEl.textContent = String(totalCount)
  }, [totalCount])

  // Close menu on route change
  useEffect(() => {
    const header = hostRef.current?.querySelector('.header') as HTMLElement | null
    if (!header) return
    menuOpenRef.current = false
    header.classList.remove('show-menu', 'on-open-nav')
    header.querySelector('.header-menu')?.classList.remove('active')
    header.querySelector('.header-menu-toggle')?.classList.remove('active')
    header.querySelector('.header-dropdown')?.classList.remove('active')
  }, [pathname])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const header = host.querySelector('.header') as HTMLElement | null
    if (!header) return

    // Remove initial loader-hidden state after mount safety check
    const showTimer = window.setTimeout(() => header.classList.remove('on-loader'), 2800)

    // 0. Header LinkedIn horizontal marquee (mirrors Header.init() 40px/s loop)
    const linkedinList = header.querySelector('.header-linkedin-list') as HTMLElement | null
    if (linkedinList && linkedinList.dataset.cloned !== '1') {
      const inner = linkedinList.querySelector('.header-linkedin-list-inner')
      if (inner) {
        linkedinList.dataset.cloned = '1'
        linkedinList.appendChild(inner.cloneNode(true))
        linkedinList.classList.add('header-linkedin-track')
      }
    }

    // 1. News ticker 3s vertical cycle
    const newsItems = Array.from(header.querySelectorAll('.related-news-item'))
    let activeNewsIdx = 0
    if (newsItems.length > 0) {
      newsItems.forEach((el, i) => {
        el.classList.remove('active', 'de-active', 'opacity')
        if (i === 0) el.classList.add('active')
      })
    }
    const tickerInterval = window.setInterval(() => {
      if (newsItems.length < 2) return
      const prev = newsItems[activeNewsIdx]
      activeNewsIdx = (activeNewsIdx + 1) % newsItems.length
      const next = newsItems[activeNewsIdx]
      prev.classList.remove('active')
      prev.classList.add('de-active')
      next.classList.remove('de-active', 'opacity')
      next.classList.add('active')
      window.setTimeout(() => {
        prev.classList.remove('de-active')
        prev.classList.add('opacity')
      }, 500)
    }, 3000)

    // 2. Menu 6-dot hexagon burst toggle
    const toggleBtns = Array.from(header.querySelectorAll('.header-menu-toggle, .header-menu-btn'))
    const dots = Array.from(header.querySelectorAll('.header-menu-toggle-dot'))

    const setMenuOpen = (next: boolean) => {
      menuOpenRef.current = next
      if (next) {
        openScrollYRef.current = lenis?.scroll ?? window.scrollY
        header.classList.add('show-menu', 'on-open-nav')
        header.querySelector('.header-menu')?.classList.add('active')
        header.querySelector('.header-menu-toggle')?.classList.add('active')
        header.querySelector('.header-dropdown')?.classList.add('active')
        if (dots.length > 0) {
          const r = 10
          gsap
            .timeline()
            .to(dots, { x: 0, y: 0, scale: 0.6, duration: 0.18, ease: 'power2.in' })
            .to(dots, {
              x: (i) => Math.cos((i * Math.PI) / 3) * r,
              y: (i) => Math.sin((i * Math.PI) / 3) * r,
              scale: 1,
              duration: 0.36,
              ease: 'back.out(1.5)',
            })
        }
      } else {
        header.classList.remove('show-menu', 'on-open-nav')
        header.querySelector('.header-menu')?.classList.remove('active')
        header.querySelector('.header-menu-toggle')?.classList.remove('active')
        header.querySelector('.header-dropdown')?.classList.remove('active')
        if (dots.length > 0) {
          gsap.to(dots, { x: 0, y: 0, scale: 1, duration: 0.28, ease: 'power2.out' })
        }
      }
    }

    const onToggleClick = (e: Event) => {
      e.preventDefault()
      setMenuOpen(!menuOpenRef.current)
    }
    toggleBtns.forEach((b) => b.addEventListener('click', onToggleClick))

    // 3. Cart button click opens React CartDrawer
    const cartBtn = header.querySelector('.header-cart, .w-commerce-commercecartopenlink')
    const onCartClick = (e: Event) => {
      e.preventDefault()
      e.stopPropagation()
      openCart()
    }
    cartBtn?.addEventListener('click', onCartClick)

    // 4. Intercept internal <a> clicks for instant SPA routing
    const onLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a')
      if (!target) return
      const href = target.getAttribute('href')
      if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) {
        return
      }
      if (target.closest('.header-cart, .w-commerce-commercecartopenlink')) return
      e.preventDefault()
      setMenuOpen(false)
      navigate(href)
    }
    header.addEventListener('click', onLinkClick)

    // 5. Scroll listener: .on-scroll (collapse UNITED CARRIERS -> UC), .on-hide, .on-dark
    const detectDark = () => {
      const probeY = 72
      const probeX = Math.round(window.innerWidth * 0.5)
      const stack = document.elementsFromPoint(probeX, probeY)
      const sec = stack.find(
        (el) =>
          el.hasAttribute('data-section') ||
          el.hasAttribute('data-header-theme') ||
          el.classList.contains('cta') ||
          el.classList.contains('home-ins') ||
          el.classList.contains('home-hero') ||
          el.classList.contains('home-why'),
      ) as HTMLElement | undefined

      if (!sec) {
        header.classList.toggle('on-dark', pathname === '/' && window.scrollY < window.innerHeight * 0.9)
        return
      }
      const attr = sec.getAttribute('data-section') || sec.getAttribute('data-header-theme')
      const isDark =
        attr === 'dark' ||
        sec.classList.contains('cta') ||
        sec.classList.contains('home-ins') ||
        sec.classList.contains('home-hero')
      header.classList.toggle('on-dark', isDark)
    }

    let lastDetectTime = 0
    let lastDetectY = -9999

    const onScroll = () => {
      const y = lenis?.scroll ?? window.scrollY
      header.classList.toggle('on-scroll', y > 45)

      if (menuOpenRef.current && Math.abs(y - openScrollYRef.current) > 50) {
        setMenuOpen(false)
      }

      if (!menuOpenRef.current) {
        if (y > 160 && y > lastYRef.current + 5) {
          header.classList.add('on-hide')
        } else if (y < lastYRef.current - 5 || y <= 160) {
          header.classList.remove('on-hide')
        }
      }
      lastYRef.current = y
      const now = performance.now()
      if (Math.abs(y - lastDetectY) >= 40 || now - lastDetectTime >= 120) {
        lastDetectY = y
        lastDetectTime = now
        detectDark()
      }
    }

    detectDark()
    window.addEventListener('scroll', onScroll, { passive: true })
    if (lenis) lenis.on('scroll', onScroll)

    return () => {
      window.clearTimeout(showTimer)
      window.clearInterval(tickerInterval)
      toggleBtns.forEach((b) => b.removeEventListener('click', onToggleClick))
      cartBtn?.removeEventListener('click', onCartClick)
      header.removeEventListener('click', onLinkClick)
      window.removeEventListener('scroll', onScroll)
      if (lenis) lenis.off('scroll', onScroll)
    }
  }, [lenis, navigate, openCart, pathname])

  return <div ref={hostRef} style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: headerHtml }} />
}
