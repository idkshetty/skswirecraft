import React, { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { EXACT_FOOTER_HTML } from '../data/exactMarkup'

interface Particle {
  originX: number
  originY: number
  x: number
  y: number
  vx: number
  vy: number
  ease: number
  targetEase: number
  friction: number
  size: number
  color: string
}

const FOOTER_WORDMARK_TEXT = 'SKS WIRECRAFT'

export const ExactFooter: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const footerHtml = useMemo(
    () => EXACT_FOOTER_HTML.replaceAll('src="/images/', `src="${import.meta.env.BASE_URL}images/`),
    [],
  )

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    // 1. Intercept internal <a> clicks for React SPA navigation
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest('a')
      if (!a) return
      const href = a.getAttribute('href')
      if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) return
      e.preventDefault()
      navigate(href)
    }
    host.addEventListener('click', onClick)

    // 2. Wire Industries / Services sliding pill toggle + continuous marquee
    const switchBtns = Array.from(host.querySelectorAll('.footer-info-btn')) as HTMLElement[]
    const activePill = host.querySelector('.footer-info-active') as HTMLElement | null
    const infoLists = Array.from(host.querySelectorAll('.footer-info-text-list')) as HTMLElement[]

    // Clone items once so each marquee loops seamlessly
    infoLists.forEach((list) => {
      if (list.dataset.cloned === '1') return
      list.dataset.cloned = '1'
      const kids = Array.from(list.children)
      kids.forEach((k) => list.appendChild(k.cloneNode(true)))
      list.classList.add('footer-info-text-track-active')
    })

    const activateFooterTab = (idx: number) => {
      switchBtns.forEach((b, i) => b.classList.toggle('active', i === idx))
      infoLists.forEach((l, i) => {
        gsap.set(l, { display: i === idx ? 'flex' : 'none', opacity: i === idx ? 1 : 0 })
      })
      if (activePill) {
        gsap
          .timeline()
          .to(activePill, {
            xPercent: idx * 100,
            scaleX: 0.95,
            scaleY: 0.85,
            duration: 0.24,
            ease: 'power2.inOut',
          })
          .to(activePill, { scaleX: 1, scaleY: 1, duration: 0.22, ease: 'back.out(2)' })
      }
    }
    if (infoLists.length > 0) activateFooterTab(0)

    const switchHandlers = switchBtns.map((btn, i) => {
      const fn = () => activateFooterTab(i)
      btn.addEventListener('click', fn)
      return { btn, fn }
    })

    // 3. Exact verbatim interactive dot-matrix particle wordmark (Ot/vt/bt from layout-BqW6AIsF.js)
    let canvas = host.querySelector('#footer-particle-canvas') as HTMLCanvasElement | null
    const logoWrap =
      (host.querySelector('.footer-logo-canvas') as HTMLElement | null) ||
      (host.querySelector('.footer-logo-main') as HTMLElement | null)

    if (!canvas && logoWrap) {
      canvas = document.createElement('canvas')
      canvas.id = 'footer-particle-canvas'
      canvas.className = 'footer-logo-canvas-inner'
      logoWrap.appendChild(canvas)
    }

    let rafId = 0
    let destroyed = false
    let cleanupParticles = () => {}

    if (canvas) {
      const ctx = canvas.getContext('2d')
      const parent = (canvas.parentElement || logoWrap || host) as HTMLElement
      let dpr = Math.min(window.devicePixelRatio || 1, 2)
      let cw = 0
      let ch = 0
      let parentW = 0
      let parentH = 0
      let particles: Particle[] = []
      let visible = false
      let hasMounted = false
      let resizeTimer: number | null = null
      const mouse = {
        x: -9999,
        y: -9999,
        isActive: false,
        timeout: null as number | null,
      }

      const sampleParticles = () => {
        if (!canvas || !ctx) return
        particles = []
        const gap = Math.max(2, Math.round(4 * dpr))
        const size = 2 * dpr
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        // Render SKS WIRECRAFT wordmark in BT Steinhart centered inside the oversized canvas
        const text = FOOTER_WORDMARK_TEXT
        let fs = Math.floor(parentW * 0.145)
        ctx.font = `700 ${fs}px "BT Steinhart", "Arial Narrow", Arial, sans-serif`
        const mw = ctx.measureText(text).width
        if (mw > parentW * 0.96) {
          fs = Math.floor((fs * parentW * 0.96) / mw)
          ctx.font = `700 ${fs}px "BT Steinhart", "Arial Narrow", Arial, sans-serif`
        }
        ctx.fillStyle = '#A0A0A0'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(text, canvas.width / 2, canvas.height / 2 + fs * 0.04)

        const x0 = Math.max(0, Math.floor((canvas.width - parentW) / 2))
        const x1 = Math.min(canvas.width, Math.ceil((canvas.width + parentW) / 2))
        const y0 = Math.max(0, Math.floor((canvas.height - parentH) / 2))
        const y1 = Math.min(canvas.height, Math.ceil((canvas.height + parentH) / 2))

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        for (let y = y0; y < y1; y += gap) {
          for (let x = x0; x < x1; x += gap) {
            const idx = (y * canvas.width + x) * 4
            const a = imgData[idx + 3]
            if (a > 40) {
              particles.push({
                originX: x,
                originY: y,
                // Start randomly scattered across the oversized canvas so dots converge on scroll-enter
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: 0,
                vy: 0,
                ease: 0.04 + 0.04 * Math.random(),
                targetEase: 0.2 + 0.2 * Math.random(),
                friction: 0.8 + 0.15 * Math.random(),
                size,
                color: '#A0A0A0',
              })
            }
          }
        }
      }

      const resize = () => {
        if (!canvas || !ctx || destroyed) return
        if (window.innerWidth <= 991) {
          canvas.style.display = 'none'
          particles = []
          return
        }
        canvas.style.display = 'block'
        dpr = Math.min(window.devicePixelRatio || 1, 2)
        const w = Math.max(300, parent.clientWidth || window.innerWidth)
        const h = Math.max(72, parent.clientHeight || Math.round(w * 0.08))
        parentW = w * dpr
        parentH = h * dpr
        // Exact oversized canvas (1.5x width x 3x height) centered over .footer-logo-canvas
        // so repelled particles fly beyond the wordmark bounds without clipping
        cw = 1.5 * w
        ch = 3 * h
        canvas.width = Math.round(cw * dpr)
        canvas.height = Math.round(ch * dpr)
        canvas.style.width = `${cw}px`
        canvas.style.height = `${ch}px`
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        if (hasMounted) sampleParticles()
      }

      const tick = () => {
        if (destroyed || !ctx || !canvas) return
        if (!visible) {
          rafId = 0
          return
        }
        rafId = requestAnimationFrame(tick)
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        const actualRadius = 70 * dpr
        const radiusSq = actualRadius * actualRadius

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i]
          if (mouse.isActive) {
            const dx = mouse.x - p.x
            const dy = mouse.y - p.y
            const distSq = dx * dx + dy * dy
            if (distSq < radiusSq && distSq > 0.01) {
              p.ease = p.targetEase
              const dist = Math.sqrt(distSq)
              const force = -((actualRadius - dist) / actualRadius) * 150 * (0.5 + Math.random())
              p.vx += (dx / dist) * force + (Math.random() - 0.5)
              p.vy += (dy / dist) * force + (Math.random() - 0.5)
            }
          }
          p.x += (p.vx *= p.friction) + (p.originX - p.x) * p.ease
          p.y += (p.vy *= p.friction) + (p.originY - p.y) * p.ease
          ctx.fillStyle = p.color
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      const startLoop = () => {
        if (!destroyed && visible && !rafId && particles.length > 0) {
          rafId = requestAnimationFrame(tick)
        }
      }

      const onResize = () => {
        if (resizeTimer) window.clearTimeout(resizeTimer)
        resizeTimer = window.setTimeout(() => {
          resize()
          startLoop()
        }, 120)
      }

      // Listen on window because Webflow .footer-logo-canvas-inner has pointer-events: none
      const onMove = (e: MouseEvent) => {
        if (!canvas || !visible) return
        const rect = canvas.getBoundingClientRect()
        mouse.x = (e.clientX - rect.left) * dpr
        mouse.y = (e.clientY - rect.top) * dpr
        mouse.isActive = true
        if (mouse.timeout) window.clearTimeout(mouse.timeout)
        mouse.timeout = window.setTimeout(() => {
          mouse.isActive = false
        }, 100)
        startLoop()
      }

      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? false
          if (visible) startLoop()
          else if (rafId) {
            cancelAnimationFrame(rafId)
            rafId = 0
          }
        },
        { threshold: 0.05 },
      )
      io.observe(parent)

      resize()
      const fontsReady = document.fonts?.ready ?? Promise.resolve()
      fontsReady.then(() => {
        if (destroyed) return
        hasMounted = true
        if (window.innerWidth > 991) {
          sampleParticles()
          startLoop()
        }
      })

      window.addEventListener('resize', onResize)
      window.addEventListener('mousemove', onMove, { passive: true })

      cleanupParticles = () => {
        destroyed = true
        if (rafId) cancelAnimationFrame(rafId)
        if (resizeTimer) window.clearTimeout(resizeTimer)
        if (mouse.timeout) window.clearTimeout(mouse.timeout)
        window.removeEventListener('resize', onResize)
        window.removeEventListener('mousemove', onMove)
        io.disconnect()
      }
    }

    return () => {
      host.removeEventListener('click', onClick)
      switchHandlers.forEach(({ btn, fn }) => btn.removeEventListener('click', fn))
      cleanupParticles()
    }
  }, [navigate])

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: footerHtml }} />
}
