import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ShoppingBag } from 'lucide-react'
import { NEWS_TICKER_ITEMS } from '../data/unitedCarriersContent'
import { useCart } from '../context/CartContext'
import { UnitedCarriersHeaderLogo } from './icons/UnitedCarriersSvgs'
import { useLenis } from './motion/SmoothScrollProvider'

const MENU_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Industries', to: '/industries' },
  { label: 'Insights', to: '/insights' },
  { label: 'Careers', to: '/careers' },
  { label: 'Community', to: '/community' },
  { label: 'Contact', to: '/contact' },
]

interface HeaderProps {
  onReplayIntro?: () => void
}

export const Header: React.FC<HeaderProps> = ({ onReplayIntro }) => {
  const { pathname } = useLocation()
  const { totalCount, openCart } = useCart()
  const { lenis } = useLenis()
  const [tickerIdx, setTickerIdx] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [isDarkTheme, setIsDarkTheme] = useState(pathname === '/')
  const lastYRef = useRef(0)
  const openScrollYRef = useRef(0)
  const dotsRef = useRef<(HTMLSpanElement | null)[]>([])

  // 3s vertical news ticker cycle
  useEffect(() => {
    const id = window.setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % NEWS_TICKER_ITEMS.length)
    }, 3000)
    return () => window.clearInterval(id)
  }, [])

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  // Animate 6-dot Menu icon into a hexagon ring on open
  useEffect(() => {
    const dots = dotsRef.current.filter(Boolean) as HTMLSpanElement[]
    if (!dots.length) return

    if (menuOpen) {
      openScrollYRef.current = window.scrollY
      const radius = 10.5
      const tl = gsap.timeline()
      tl.to(dots, {
        x: 0,
        y: 0,
        scale: 0.6,
        opacity: 1,
        duration: 0.18,
        ease: 'power2.in',
      }).to(dots, {
        x: (i) => Math.cos((i * Math.PI) / 3 - Math.PI / 2) * radius,
        y: (i) => Math.sin((i * Math.PI) / 3 - Math.PI / 2) * radius,
        scale: 1,
        opacity: 1,
        duration: 0.36,
        ease: 'back.out(1.5)',
      })
    } else {
      const restOffsets = [-8, -3, 2, 7, 0, 0]
      const restOpacities = [0.24, 0.5, 0.72, 1, 0, 0]
      gsap.to(dots, {
        x: (i) => restOffsets[i] ?? 0,
        y: 0,
        scale: (i) => (i < 4 ? 1 : 0),
        opacity: (i) => restOpacities[i] ?? 0,
        duration: 0.3,
        ease: 'power2.out',
      })
    }
  }, [menuOpen])

  // Scroll behavior: collapse logo, auto-hide on scroll down, theme detection, auto-close menu >50px
  useEffect(() => {
    const detectTheme = () => {
      if (menuOpen) return
      const probeX = Math.round(window.innerWidth * 0.5)
      const probeY = 66
      const stack = document.elementsFromPoint(probeX, probeY)
      const themed = stack.find((el) => el.hasAttribute('data-header-theme')) as HTMLElement | undefined
      if (themed) {
        setIsDarkTheme(themed.getAttribute('data-header-theme') === 'dark')
      } else {
        setIsDarkTheme(pathname === '/' && window.scrollY < window.innerHeight * 0.85)
      }
    }

    const onScroll = () => {
      const y = lenis?.scroll ?? window.scrollY
      setScrolled(y > 60)

      if (menuOpen && window.innerWidth > 991 && Math.abs(y - openScrollYRef.current) > 50) {
        setMenuOpen(false)
      }

      if (!menuOpen) {
        if (y > 160 && y > lastYRef.current + 4) {
          setHidden(true)
        } else if (y < lastYRef.current - 4 || y <= 160) {
          setHidden(false)
        }
      }
      lastYRef.current = y
      detectTheme()
    }

    detectTheme()
    window.addEventListener('scroll', onScroll, { passive: true })
    if (lenis) lenis.on('scroll', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (lenis) lenis.off('scroll', onScroll)
    }
  }, [lenis, menuOpen, pathname])

  const useDarkChrome = menuOpen || isDarkTheme || (!scrolled && pathname === '/')

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-[120] transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
          hidden ? '-translate-y-[102%]' : 'translate-y-0'
        }`}
      >
        {/* Top Utility / News Ticker Bar */}
        <div
          className={`hidden border-b px-6 py-2 text-[11px] transition-colors duration-300 md:flex md:items-center md:justify-between lg:px-10 ${
            useDarkChrome
              ? 'border-white/10 bg-[#0A0A0A]/85 text-white/80 backdrop-blur-md'
              : 'border-[#111111]/10 bg-[#FFFFFF]/92 text-[#111111]/80 backdrop-blur-md'
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#FF5500]">
              News:
            </span>
            <div className="relative h-[16px] w-[42vw] max-w-[540px] overflow-hidden">
              {NEWS_TICKER_ITEMS.map((item, idx) => {
                const isActive = idx === tickerIdx
                const isPrev = idx === (tickerIdx - 1 + NEWS_TICKER_ITEMS.length) % NEWS_TICKER_ITEMS.length
                return (
                  <Link
                    key={item.slug}
                    to={`/insights/${item.slug}`}
                    className={`absolute inset-0 truncate transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#FF5500] ${
                      isActive
                        ? 'translate-y-0 opacity-100'
                        : isPrev
                          ? '-translate-y-full opacity-0 pointer-events-none'
                          : 'translate-y-full opacity-0 pointer-events-none'
                    }`}
                  >
                    {item.title}
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.06em]">
            <a
              href="https://www.carboncare.org/en/co2-emissions-calculator"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#FF5500] transition-colors"
            >
              Carbon Calculator
            </a>
            <span className="opacity-30">|</span>
            <a
              href="http://u25prd.webtracker.wisegrid.net/Login/Login.aspx?ReturnUrl=%2fDefault.aspx"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#FF5500] transition-colors"
            >
              Live Tracking Portal
            </a>
          </div>
        </div>

        {/* Main Header Bar */}
        <div
          className={`flex items-center justify-between px-5 py-3.5 transition-colors duration-300 lg:px-10 ${
            menuOpen
              ? 'bg-[#111111] text-white border-b border-white/10'
              : scrolled
                ? useDarkChrome
                  ? 'bg-[#0A0A0A]/75 text-white backdrop-blur-md border-b border-white/10'
                  : 'bg-[#FFFFFF]/95 text-[#111111] backdrop-blur-md border-b border-[#111111]/10'
                : useDarkChrome
                  ? 'bg-transparent text-white'
                  : 'bg-[#FFFFFF]/90 text-[#111111] backdrop-blur-md border-b border-[#111111]/10'
          }`}
        >
          {/* Left: Collapsing Wordmark -> UC */}
          <Link
            to="/"
            data-cursor="hidden"
            className="flex items-center py-1 transition-opacity hover:opacity-80"
            aria-label="United Carriers Home"
            onClick={() => {
              if (pathname === '/' && onReplayIntro) {
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }
            }}
          >
            <UnitedCarriersHeaderLogo collapsed={scrolled && !menuOpen} />
          </Link>

          {/* Center: Menu Toggle with 6-Dot Hexagon Burst */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="group flex items-center gap-3 rounded-full border border-current/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <span className="uc-roll-text">
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </span>
            <span className="relative flex h-5 w-7 items-center justify-center">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span
                  key={i}
                  ref={(el) => {
                    dotsRef.current[i] = el
                  }}
                  className="absolute h-[3.5px] w-[3.5px] rounded-full bg-current"
                />
              ))}
            </span>
          </button>

          {/* Right: Cart + Work With Us CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-current/20 transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
              aria-label={`Open cart (${totalCount} items)`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF5500] px-1 font-mono text-[9px] text-white">
                {totalCount}
              </span>
            </button>

            <Link
              to="/contact"
              className={`uc-btn hidden sm:inline-flex !py-2.5 !px-5 ${
                useDarkChrome ? 'uc-btn-white' : 'uc-btn-black'
              }`}
            >
              <span className="uc-roll-text">
                <span>Work with us</span>
                <span>Work with us</span>
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Fullscreen Dropdown Menu Overlay */}
      <div
        className={`fixed inset-0 z-[115] flex flex-col justify-between bg-[#111111] text-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          menuOpen
            ? 'pointer-events-auto opacity-100 translate-y-0'
            : 'pointer-events-none opacity-0 -translate-y-6'
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="h-24 shrink-0" />

        <nav className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 items-center gap-6 px-6 py-8 md:grid-cols-2 lg:px-10">
          <ul className="flex flex-col gap-1.5 sm:gap-2">
            {MENU_LINKS.map((link, idx) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`group flex items-baseline gap-4 py-1 transition-colors hover:text-[#FF5500] ${
                    pathname === link.to ? 'text-[#FF5500]' : 'text-white'
                  }`}
                >
                  <span className="font-mono text-xs text-white/35">
                    0{idx + 1}
                  </span>
                  <span className="uc-roll-text font-heading text-4xl font-bold uppercase leading-[1.02] sm:text-5xl lg:text-6xl">
                    <span>{link.label}</span>
                    <span>{link.label}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-col justify-end gap-8 border-t border-white/10 pt-8 md:border-l md:border-t-0 md:pl-12 md:pt-0">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/45 mb-2">
                Connect with us:
              </p>
              <a
                href="mailto:contact@unitedcarriers.com"
                className="font-heading text-2xl font-bold uppercase text-white hover:text-[#FF5500] transition-colors sm:text-3xl"
              >
                contact@unitedcarriers.com
              </a>
              <p className="mt-2 font-mono text-xs text-white/60">
                Hotline: 1300 000 082 — Mon–Fri 8:30AM–5PM AEST
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/contact" className="uc-btn uc-btn-white">
                Work with us
              </Link>
              <Link to="/merchandises" className="uc-btn uc-btn-ghost-dark">
                Merchandise Store
              </Link>
            </div>
          </div>
        </nav>

        {/* Bottom Continuous LinkedIn Marquee */}
        <a
          href="https://www.linkedin.com/company/united-carriers-apac/"
          target="_blank"
          rel="noreferrer"
          className="uc-marquee-wrap overflow-hidden border-t border-white/10 py-3.5 hover:bg-[#FF5500] hover:text-white transition-colors"
        >
          <div className="uc-marquee-track-fast items-center gap-12 font-mono text-xs uppercase tracking-[0.14em] text-white/75">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className="whitespace-nowrap">
                Follow us on LinkedIn &nbsp;&nbsp;•
              </span>
            ))}
          </div>
        </a>
      </div>
    </>
  )
}
