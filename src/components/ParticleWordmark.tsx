import React, { useEffect, useRef } from 'react'
import { UC_IMAGES } from '../data/unitedCarriersAssets'

interface Particle {
  ox: number
  oy: number
  x: number
  y: number
  vx: number
  vy: number
  ease: number
  friction: number
}

/**
 * Exact United Carriers interactive particle-canvas footer wordmark:
 * Samples logo-dot.png pixel-by-pixel (with automatic BT Steinhart text fallback
 * if CORS blocks canvas readback), draws #A0A0A0 dots, and applies explosive cursor
 * repulsion with spring return only while visible in viewport.
 */
export const ParticleWordmark: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let particles: Particle[] = []
    let animId = 0
    let visible = true
    let destroyed = false
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let mouseX = -9999
    let mouseY = -9999

    const populateFromImageData = (data: Uint8ClampedArray, imgW: number, imgH: number, gap: number) => {
      const next: Particle[] = []
      for (let y = 0; y < imgH; y += gap) {
        for (let x = 0; x < imgW; x += gap) {
          const idx = (y * imgW + x) * 4
          const a = data[idx + 3]
          const r = data[idx]
          const g = data[idx + 1]
          const b = data[idx + 2]
          // Support both transparent PNG logos and dark-on-light images
          const isOpaqueDark = a > 120 && (r < 220 || g < 220 || b < 220)
          if (isOpaqueDark || (a > 120 && r + g + b < 680)) {
            next.push({
              ox: x / dpr,
              oy: y / dpr,
              x: x / dpr,
              y: y / dpr,
              vx: 0,
              vy: 0,
              ease: 0.04 + Math.random() * 0.04,
              friction: 0.8 + Math.random() * 0.15,
            })
          }
        }
      }
      return next
    }

    const fallbackTextParticles = () => {
      const off = document.createElement('canvas')
      off.width = Math.floor(width * dpr)
      off.height = Math.floor(height * dpr)
      const octx = off.getContext('2d')
      if (!octx) return []
      octx.scale(dpr, dpr)
      const text = width < 560 ? 'UC' : 'UNITED CARRIERS'
      let fontSize = width < 560 ? Math.floor(width * 0.34) : Math.floor(width * 0.115)
      octx.font = `700 ${fontSize}px "BT Steinhart", "Arial Narrow", Arial, sans-serif`
      const m = octx.measureText(text).width
      if (m > width * 0.96) {
        fontSize = Math.floor((fontSize * width * 0.96) / m)
        octx.font = `700 ${fontSize}px "BT Steinhart", "Arial Narrow", Arial, sans-serif`
      }
      octx.fillStyle = '#111111'
      octx.textAlign = 'center'
      octx.textBaseline = 'middle'
      octx.fillText(text, width / 2, height / 2 + fontSize * 0.04)
      const img = octx.getImageData(0, 0, off.width, off.height)
      return populateFromImageData(img.data, off.width, off.height, Math.round(4 * dpr))
    }

    const build = () => {
      const rect = container.getBoundingClientRect()
      width = Math.max(300, rect.width)
      height = Math.max(90, Math.min(210, Math.round(width * 0.135)))
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Try loading exact logo-dot.png with crossOrigin anonymous
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        if (destroyed) return
        try {
          const off = document.createElement('canvas')
          off.width = Math.floor(width * dpr)
          off.height = Math.floor(height * dpr)
          const octx = off.getContext('2d')
          if (!octx) throw new Error('No 2d ctx')
          const scale = Math.min(off.width / img.width, (off.height * 0.92) / img.height)
          const dw = img.width * scale
          const dh = img.height * scale
          const dx = (off.width - dw) / 2
          const dy = (off.height - dh) / 2
          octx.drawImage(img, dx, dy, dw, dh)
          const data = octx.getImageData(0, 0, off.width, off.height)
          const parsed = populateFromImageData(data.data, off.width, off.height, Math.round(4 * dpr))
          particles = parsed.length > 50 ? parsed : fallbackTextParticles()
        } catch {
          particles = fallbackTextParticles()
        }
      }
      img.onerror = () => {
        if (destroyed) return
        particles = fallbackTextParticles()
      }
      img.src = width < 640 ? UC_IMAGES.footerLogoMb : UC_IMAGES.footerLogoDot
      // Seed immediately with text fallback so there is never an empty flash
      particles = fallbackTextParticles()
    }

    build()
    window.addEventListener('resize', build)

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 },
    )
    observer.observe(container)

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseX = e.clientX - rect.left
      mouseY = e.clientY - rect.top
    }
    const onLeave = () => {
      mouseX = -9999
      mouseY = -9999
    }

    canvas.addEventListener('mousemove', onMove)
    canvas.addEventListener('mouseleave', onLeave)

    const radiusSq = 3000 * (dpr * 0.8)

    const tick = () => {
      animId = requestAnimationFrame(tick)
      if (!visible) return

      ctx.clearRect(0, 0, width, height)
      const r = width < 640 ? 1.1 : 1.75
      ctx.fillStyle = '#A0A0A0'

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const dx = p.x - mouseX
        const dy = p.y - mouseY
        const distSq = dx * dx + dy * dy

        if (distSq < radiusSq && distSq > 0.01) {
          const angle = Math.atan2(dy, dx)
          const force = (-radiusSq / Math.max(distSq, 120)) * 0.25
          p.vx += Math.cos(angle) * (-force * 6) + (Math.random() - 0.5) * 2.4
          p.vy += Math.sin(angle) * (-force * 6) + (Math.random() - 0.5) * 2.4
        }

        const boostEase = distSq < radiusSq * 4 ? p.ease * 2.2 : p.ease
        p.vx += (p.ox - p.x) * boostEase
        p.vy += (p.oy - p.y) * boostEase
        p.vx *= p.friction
        p.vy *= p.friction
        p.x += p.vx
        p.y += p.vy

        ctx.beginPath()
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    animId = requestAnimationFrame(tick)

    return () => {
      destroyed = true
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', build)
      observer.disconnect()
      canvas.removeEventListener('mousemove', onMove)
      canvas.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <div ref={containerRef} className="w-full overflow-hidden py-4 select-none">
      <canvas ref={canvasRef} className="block w-full cursor-crosshair" />
    </div>
  )
}
