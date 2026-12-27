import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'
import { mountHeroGlobe, type HeroGlobeHandle } from '../components/three/mountHeroGlobe'
import { mountOceanScene, type WebflowOceanElement } from '../components/three/mountOceanScene'
import { mountFactoryLine3D } from '../components/three/mountFactoryLine3D'

gsap.registerPlugin(ScrollTrigger, CustomEase)

/**
 * Exact fluid unit converter matching unitedcarriers.com bundle helper `f(val, unit)`:
 * Converts artboard rem/vh/vw values into exact pixels at current viewport.
 */
function f(val: number, unit: 'rem' | 'vh' | 'vw'): number {
  const w = window.innerWidth
  const h = window.innerHeight
  if (unit === 'vh') return (val * h) / 100
  if (unit === 'vw') return (val * w) / 100
  const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || (w * 0.005787037)
  return (val / 10) * rootPx
}

function getOceanDefaults() {
  const w = window.innerWidth
  return {
    minDistance: w > 991 ? 8 : 12,
    wakeStartY: w > 991 ? -0.5 : -0.2,
    wakeWidth: w > 991 ? 2.2 : 1.9,
    overlayScale: 1 / 0.082,
  }
}

export interface ExactHomeController {
  playHeroOnce: () => void
  destroy: () => void
}

export function initExactHome(
  root: HTMLElement,
  opts: { resizeLenis: () => void },
): ExactHomeController {
  const cleanups: (() => void)[] = []
  const timelines: (gsap.core.Timeline | gsap.core.Tween)[] = []
  const mm = gsap.matchMedia()
  cleanups.push(() => mm.revert())

  const cinematicSmooth = CustomEase.create('cinematicSmooth', '0.25, 0.1, 0.25, 1')
  const cinematicSilk = CustomEase.create('cinematicSilk', '0.45, 0.05, 0.55, 0.95')

  const q = (sel: string) => root.querySelector(sel) as HTMLElement | null
  const qa = (sel: string) => Array.from(root.querySelectorAll(sel)) as HTMLElement[]

  // Remove stale lazy loading flags so ScrollTrigger heights settle cleanly
  qa('img').forEach((img) => img.removeAttribute('loading'))

  // ════════════════════════════════════════════════════════════════
  // 1. HERO + 3D GLOBE (exact Home.Hero)
  // ════════════════════════════════════════════════════════════════
  const heroWrap = q('.home-hero-wrap')
  const globeCanvas = q('#globe') as HTMLCanvasElement | null
  let globeHandle: HeroGlobeHandle | null = null
  let heroPlayed = false

  if (globeCanvas) {
    globeHandle = mountHeroGlobe(globeCanvas)
    cleanups.push(() => globeHandle?.destroy())
  }

  const initHeroHiddenState = () => {
    if (!heroWrap) return
    const isWide = window.innerWidth > 767
    const globeEl = heroWrap.querySelector('.home-hero-globe')
    const orange = heroWrap.querySelector('.home-hero-globe-shadow.orange')
    const blue = heroWrap.querySelector('.home-hero-globe-shadow.blue')
    const plus = heroWrap.querySelectorAll('.home-hero-globe-shadow.blue-plus, .home-hero-globe-shadow.orange-plus')
    const blur = heroWrap.querySelector('.home-hero-globe-blur')
    const canvas = heroWrap.querySelector('.home-hero-canvas')
    const textWrap = heroWrap.querySelector('.home-hero-text-wrap')

    if (isWide) {
      if (globeEl) gsap.set(globeEl, { scale: 0.4, xPercent: 20 })
      if (canvas) gsap.set(canvas, { autoAlpha: 0 })
      if (blur) gsap.set(blur, { autoAlpha: 0, scale: 0.8 })
      if (orange) gsap.set(orange, { scale: 0.9, y: 20, autoAlpha: 0, filter: 'blur(20px)' })
      if (blue) gsap.set(blue, { scale: 0.9, autoAlpha: 0, filter: 'blur(20px)' })
      if (plus.length) gsap.set(plus, { scale: 1.1, autoAlpha: 0, filter: 'blur(20px)' })
      if (textWrap) gsap.set(textWrap, { autoAlpha: 0, y: 24 })
    } else {
      if (globeEl) gsap.set(globeEl, { scale: 0.72, xPercent: 0 })
      if (canvas) gsap.set(canvas, { autoAlpha: 0 })
      if (blur) gsap.set(blur, { autoAlpha: 0, scale: 0.85 })
      if (orange) gsap.set(orange, { scale: 0.92, y: 12, autoAlpha: 0, filter: 'blur(12px)' })
      if (blue) gsap.set(blue, { scale: 0.92, autoAlpha: 0, filter: 'blur(12px)' })
      if (plus.length) gsap.set(plus, { scale: 1.05, autoAlpha: 0, filter: 'blur(12px)' })
      if (textWrap) gsap.set(textWrap, { autoAlpha: 0, y: 18 })
    }
  }
  initHeroHiddenState()

  const playHeroOnce = () => {
    if (heroPlayed || !heroWrap) return
    heroPlayed = true
    heroWrap.querySelectorAll('[data-init-hidden]').forEach((el) => el.removeAttribute('data-init-hidden'))

    const globeEl = heroWrap.querySelector('.home-hero-globe')
    const orange = heroWrap.querySelector('.home-hero-globe-shadow.orange')
    const blue = heroWrap.querySelector('.home-hero-globe-shadow.blue')
    const plus = heroWrap.querySelectorAll('.home-hero-globe-shadow.blue-plus, .home-hero-globe-shadow.orange-plus')
    const blur = heroWrap.querySelector('.home-hero-globe-blur')
    const canvas = heroWrap.querySelector('.home-hero-canvas')
    const textWrap = heroWrap.querySelector('.home-hero-text-wrap')
    const labels = heroWrap.querySelectorAll('.globe-label-text')

    const tl = gsap.timeline({ delay: 0.1 })
    timelines.push(tl)
    if (globeEl) tl.to(globeEl, { scale: 1, xPercent: 0, autoAlpha: 1, duration: 1, ease: 'expo.out' }, 0)
    if (orange) tl.to(orange, { y: 0, x: 0, scale: 1, autoAlpha: 1, filter: 'blur(0px)', duration: 1.2, ease: 'circ.inOut' }, 0.05)
    if (blue) tl.to(blue, { y: 0, x: 0, scale: 1, autoAlpha: 1, filter: 'blur(0px)', duration: 1.2, ease: 'circ.inOut' }, 0.1)
    if (plus.length) tl.to(plus, { scale: 1, autoAlpha: 1, filter: 'blur(0px)', duration: 1.2, ease: 'back.out(1.3)' }, 0.15)
    if (canvas) tl.to(canvas, { autoAlpha: 1, duration: 0.9 }, 0.1)
    if (blur) tl.to(blur, { autoAlpha: 1, scale: 1, duration: 1, ease: 'back.out(1.3)' }, 0.15)
    if (textWrap) tl.to(textWrap, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 0.15)
    if (labels.length) tl.fromTo(labels, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.03 }, 0.35)

    // Scroll exit dim & starfield fade (desktop only, reactive via matchMedia)
    const heroSection = heroWrap.querySelector('.home-hero')
    const starEl = heroWrap.querySelector('.home-hero-bg-star')
    if (heroSection && globeEl) {
      mm.add('(min-width: 992px)', () => {
        const tlGlobe = gsap.timeline({
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top-=20%',
            end: 'center top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        tlGlobe.to(globeEl, { autoAlpha: 0, filter: 'brightness(0.2)', duration: 1, ease: 'none' }, 0)
        if (starEl) {
          tlGlobe.fromTo(starEl, { opacity: 0.18, scale: 1 }, { opacity: 0, scale: 1.1, duration: 1, ease: 'none' }, 0)
        }
        return () => {
          tlGlobe.kill()
        }
      })
    }
  }

  // ════════════════════════════════════════════════════════════════
  // 2. INTRO + COUNT-UP STATS (exact Home.Intro)
  // ════════════════════════════════════════════════════════════════
  const introWrap = q('.home-intro-wrap')
  if (introWrap) {
    const statItems = introWrap.querySelectorAll('.home-intro-stats-item')
    if (statItems.length) {
      gsap.set(statItems, { autoAlpha: 0, y: f(60, 'rem') })
      ScrollTrigger.batch(statItems, {
        start: 'top 85%',
        batchMax: 1,
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.75, stagger: 0.12, ease: 'power3.out' })
        },
      })
    }

    introWrap.querySelectorAll<HTMLElement>('[data-count]').forEach((node) => {
      const txt = node.textContent?.trim() || '0'
      const hasComma = txt.includes(',')
      const hasDot = txt.includes('.')
      const target = parseFloat(txt.replace(/,/g, ''))
      const obj = { value: 0 }
      timelines.push(
        gsap.to(obj, {
          value: target,
          duration: 1.15,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: node.closest('.home-intro-stats-item') || node,
            start: 'top 85%',
            once: true,
          },
          onUpdate: () => {
            node.textContent = hasComma
              ? Math.round(obj.value).toLocaleString()
              : hasDot
                ? obj.value.toFixed(1)
                : String(Math.round(obj.value))
          },
        }),
      )
    })
  }

  // ════════════════════════════════════════════════════════════════
  // 3. SERVICES — 3D ROBOTIC ARM + CONVEYOR BELT -> SHIP (Home.Service)
  // ════════════════════════════════════════════════════════════════
  const serviceWrap = q('.home-service-wrap')
  let factoryResize: (() => void) | null = null
  if (serviceWrap) {
    const serviceSection = serviceWrap.querySelector('.home-service') as HTMLElement | null
    const factoryCanvas = serviceWrap.querySelector('#sks-factory-canvas') as HTMLCanvasElement | null
    const firstScreen = serviceWrap.querySelector('.home-service-first-screen') as HTMLElement | null
    const secondScreen = serviceWrap.querySelector('.home-service-second-screen') as HTMLElement | null
    const serviceMain = serviceWrap.querySelector('.home-service-main') as HTMLElement | null
    const mainInner = serviceWrap.querySelector('.home-service-main-inner') as HTMLElement | null
    const labelEl = serviceWrap.querySelector('.home-service-label') as HTMLElement | null
    const speedInner = serviceWrap.querySelector('.home-service-speed-inner') as HTMLElement | null
    const speedNum = speedInner?.querySelector('[data-speed]') as HTMLElement | null

    // Mount unified Three.js Robotic Arm (FBX) + Conveyor Belt Assembly Line (STL)
    if (factoryCanvas && serviceSection) {
      const factoryLine = mountFactoryLine3D(factoryCanvas)
      factoryResize = () => factoryLine.resize()
      cleanups.push(() => factoryLine.destroy())

      // Master ScrollTrigger driving all 3 acts smoothly across every viewport:
      //  0.00 -> 0.38: Robotic arm picks circuit board onto conveyor belt
      //  0.38 -> 0.74: Horizontal conveyor flow above scrolling 6 SKS service cards
      //  0.74 -> 1.00: Top-down flip rotating belt vertically straight into white ISO container / ship
      const stFactory = ScrollTrigger.create({
        trigger: serviceSection,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress
          factoryLine.setProgress(p)
          if (speedInner) {
            const active = p >= 0.15 && p <= 0.96
            speedInner.classList.toggle('active', active)
            speedInner.classList.toggle('on-start', active)
          }
        },
      })
      cleanups.push(() => stFactory.kill())
    }

    // Live scroll-velocity HUD ticker (m/min conveyor line speed)
    if (speedInner && speedNum) {
      let curSpeed = 0
      let targetSpeed = 0
      let prevY = window.__ucLenis?.scroll ?? window.scrollY
      const speedTick = (_t: number, dtMs: number) => {
        const y = window.__ucLenis?.scroll ?? window.scrollY
        if (speedInner.classList.contains('active') && speedInner.classList.contains('on-start')) {
          let v = Math.abs(y - prevY) / Math.max(0.008, dtMs / 1000)
          if (!Number.isFinite(v)) v = 0
          const jitter = v > 500 ? Math.random() * 1.5 - 0.75 : 0
          targetSpeed = Math.min(48, Math.max(6, v / 45 + jitter))
        } else {
          targetSpeed = 0
        }
        const k = targetSpeed > curSpeed ? 0.1 : targetSpeed === 0 ? 0.15 : 0.06
        curSpeed += (targetSpeed - curSpeed) * k
        if (curSpeed < 0.5 && targetSpeed === 0) curSpeed = 0
        const rounded = Math.round(curSpeed)
        const str = String(rounded).padStart(2, '0')
        if (speedNum.textContent !== str) speedNum.textContent = str
        prevY = y
      }
      gsap.ticker.add(speedTick)
      cleanups.push(() => gsap.ticker.remove(speedTick))
    }

    // Act 2: Horizontal scrolling SKS Wirecraft service cards above bottom edge while conveyor stays visible in upper viewport
    if (secondScreen && serviceMain && mainInner) {
      gsap.set(serviceMain, { autoAlpha: 0, y: 24 })
      gsap.set(mainInner, { autoAlpha: 0, x: 0 })
      if (labelEl) gsap.set(labelEl, { autoAlpha: 0, x: 0 })

      const getMainScrollDist = () => {
        const vw = window.innerWidth
        const bw = mainInner.offsetWidth || Math.round(mainInner.getBoundingClientRect().width)
        return Math.max(0, bw - vw * (vw <= 767 ? 0.92 : 0.82))
      }
      const getLabelDist = () => Math.max(600, labelEl?.offsetWidth || labelEl?.scrollWidth || 1500)

      const tlCards = gsap.timeline({
        scrollTrigger: {
          trigger: firstScreen || secondScreen,
          start: 'bottom bottom',
          endTrigger: secondScreen,
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
      timelines.push(tlCards)

      tlCards
        .to(serviceMain, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out' }, 0)
        .to(mainInner, { autoAlpha: 1, duration: 0.12, ease: 'none' }, 0.02)
        .to(labelEl, { autoAlpha: 1, duration: 0.1, ease: 'none' }, 0.04)
        .to(mainInner, { x: () => -getMainScrollDist(), duration: 0.68, ease: 'none' }, 0.06)
        .to(labelEl, { x: () => -getLabelDist(), duration: 0.68, ease: 'none' }, 0.06)
        // Fade cards away entering Act 3 so the top-down vertical conveyor belt has a completely unobstructed center lane
        .to([serviceMain, labelEl], { autoAlpha: 0, y: -28, duration: 0.16, ease: 'power2.in' }, 0.8)
    }

    // Act 3 Milestones flanking the vertical conveyor belt
    const subItems = serviceWrap.querySelectorAll('.home-service-sub-item')
    if (subItems.length) {
      gsap.set(subItems, { autoAlpha: 0, y: f(60, 'rem') })
      ScrollTrigger.batch(subItems, {
        start: 'top 85%',
        batchMax: 1,
        once: true,
        onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.75, stagger: 0.12, ease: 'power3.out' }),
      })
    }
  }

  // ════════════════════════════════════════════════════════════════
  // 4. WHY US — 3D GPU OCEAN, BOBBING SHIP & 7 CLOUD LAYERS (Home.Why)
  // ════════════════════════════════════════════════════════════════
  const whyWrap = q('.home-why-wrap')
  if (whyWrap) {
    const oceanEl = whyWrap.querySelector('webflow-3d[scene="OceanScene"]') as WebflowOceanElement | null
    const whySection = whyWrap.querySelector('.home-why')
    const shipInner = whyWrap.querySelectorAll('.home-why-ship-img-inner')

    // Infinite ship bobbing modulating GPU wakeIntensity (works on all screens)
    if (shipInner.length) {
      const first = shipInner[0] as HTMLElement
      const bob = { xPercent: 0, yPercent: 0, wakeForce: 0 }
      const updateBob = () => {
        const pxX = ((first.offsetWidth || 1) * bob.xPercent) / 100
        const pxY = ((first.offsetHeight || 1) * bob.yPercent) / 100
        shipInner.forEach((el) => {
          const hEl = el as HTMLElement
          gsap.set(hEl, {
            xPercent: (pxX / (hEl.offsetWidth || 1)) * 100,
            yPercent: (pxY / (hEl.offsetHeight || 1)) * 100,
            force3D: true,
          })
        })
        if (oceanEl?.controls) oceanEl.controls.wakeIntensity = 0.4 + 0.045 * bob.wakeForce
      }
      timelines.push(
        gsap
          .timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
          .to(bob, { xPercent: 0.6, yPercent: -1.2, wakeForce: 0, duration: 2.4, onUpdate: updateBob })
          .to(bob, { xPercent: -0.45, yPercent: 2, wakeForce: 0.6, duration: 2.7, onUpdate: updateBob }),
      )
    }

    // Desktop & Tablet: GPU 3D ocean, ship aerial zoom-out & 7-layer cloud breakthrough
    mm.add('(min-width: 768px)', () => {
      const defaults = getOceanDefaults()
      let oceanHandle: { destroy: () => void } | null = null

      if (oceanEl) {
        oceanEl.controls = oceanEl.controls || {}
        Object.assign(oceanEl.controls, {
          zoomFactor: defaults.minDistance,
          fov: 35,
          wakeCenterY: defaults.wakeStartY,
          wakeSpeed: 50,
          wakeIntensity: 0.4,
          wakeWidth: defaults.wakeWidth,
          height: 1.7,
          overlayScale: defaults.overlayScale,
        })
        oceanHandle = mountOceanScene(oceanEl)
      }

      const d = { scale: 1, fov: 35, overlayScale: defaults.overlayScale }
      const o = { shipScale: 1 }
      const syncOcean = () => {
        const s = d.scale * o.shipScale
        if (oceanEl) {
          oceanEl.controls = oceanEl.controls || {}
          oceanEl.controls.zoomFactor = (defaults.minDistance || 8) / Math.max(0.05, s)
          oceanEl.controls.fov = d.fov
          oceanEl.controls.wakeCenterY = defaults.wakeStartY
          oceanEl.controls.wakeSpeed = 50
          oceanEl.controls.height = 2.5 - 0.8 * s
          oceanEl.controls.overlayScale = d.overlayScale
        }
      }
      syncOcean()

      if (whySection) {
        const scrubVal = window.innerWidth > 991 ? 1 : true
        const tlShip = gsap.timeline({
          scrollTrigger: {
            trigger: whyWrap,
            start: 'top+=100vh top',
            end: 'bottom bottom',
            endTrigger: whySection,
            scrub: scrubVal,
            invalidateOnRefresh: true,
          },
        })
        tlShip
          .fromTo(whyWrap.querySelector('.home-why-ship-img'), { scale: 1 }, { scale: 0.082, ease: cinematicSilk, duration: 1.05 }, 'shipScale')
          .fromTo(
            d,
            { scale: 1, fov: 35, overlayScale: defaults.overlayScale },
            { scale: 0.082, fov: 50, overlayScale: 1, ease: cinematicSilk, duration: 1.05, onUpdate: syncOcean },
            'shipScale',
          )

        const cloudOverlap = whyWrap.querySelector('.home-why-cloud-overlap')
        const cloudBg = whyWrap.querySelector('.home-why-cloud-overlap-bg')
        const cloudItems = whyWrap.querySelectorAll('.home-why-cloud-overlap-item')
        gsap.set([cloudOverlap, cloudBg, cloudItems], { opacity: 0, visibility: 'visible', force3D: true })
        gsap.set(whyWrap.querySelector('.home-why-cloud-overlap-item.cloud-1'), { scale: 8 })
        gsap.set(whyWrap.querySelectorAll('.home-why-cloud-overlap-item.cloud-2, .home-why-cloud-overlap-item.cloud-3, .home-why-cloud-overlap-item.cloud-5, .home-why-cloud-overlap-item.cloud-7'), { scale: 5 })
        gsap.set(whyWrap.querySelector('.home-why-cloud-overlap-item.cloud-4'), { scale: 2 })
        gsap.set(whyWrap.querySelector('.home-why-cloud-overlap-item.cloud-6'), { scale: 4 })

        const tlCloud = gsap.timeline({
          scrollTrigger: {
            trigger: whyWrap,
            start: () => `top+=${f(window.innerWidth > 991 ? 300 : 350, 'vh')} top`,
            end: 'bottom top',
            endTrigger: whySection,
            scrub: scrubVal,
            invalidateOnRefresh: true,
          },
        })

        tlCloud
          .fromTo(whyWrap.querySelector('.home-why-cloud-decor-item.cloud-1'), { x: -f(50, 'vw'), opacity: 0.3, scale: 0.8 }, { x: f(20, 'vw'), y: 30, scale: 0.6, opacity: 0, ease: cinematicSilk, duration: 1 }, 0)
          .fromTo(whyWrap.querySelector('.home-why-cloud-decor-item.cloud-2'), { x: f(100, 'vw'), y: 150, opacity: 1, scale: 0.8 }, { x: f(50, 'vw'), y: 120, scale: 0.6, opacity: 0, ease: cinematicSilk, duration: 1 }, 0)
          .fromTo(whyWrap.querySelector('.home-why-cloud-decor-item.cloud-3'), { opacity: 0, x: -f(5, 'vw'), scale: 0.7 }, { x: 0, scale: 1, opacity: 0.3, ease: cinematicSilk, duration: 1 }, 0)
          .to(whyWrap.querySelector('.home-why-main'), { autoAlpha: 0.9, ease: cinematicSilk, duration: 1 }, '<=0.6')
          .to(whyWrap.querySelector('.home-why-ship'), { scale: 0.9, duration: 1.2, ease: cinematicSilk }, '<=0')
          .to(o, { shipScale: 0.9, duration: 1.2, ease: cinematicSilk, onUpdate: syncOcean }, '<=0')
          .to([cloudOverlap, cloudBg], { opacity: 1, ease: cinematicSmooth, duration: 1.2 }, '<=0')
          .to(whyWrap.querySelector('.home-why-cloud-overlap-item.cloud-2'), { scale: 1, opacity: 1, ease: cinematicSmooth, duration: 1.3 }, '<=0')
          .to(whyWrap.querySelector('.home-why-cloud-overlap-item.cloud-7'), { scale: 1, opacity: 1, ease: cinematicSmooth, duration: 1.2 }, '<=0.2')
          .to(whyWrap.querySelector('.home-why-cloud-overlap-item.cloud-1'), { scale: 1, opacity: 1, ease: cinematicSmooth, duration: 1.5 }, '<=0.1')
          .to(whyWrap.querySelector('.home-why-cloud-overlap-item.cloud-3'), { scale: 1, opacity: 1, ease: cinematicSmooth, duration: 1.2 }, '<=0.2')
          .to(whyWrap.querySelector('.home-why-cloud-overlap-item.cloud-5'), { scale: 1, opacity: 1, ease: cinematicSmooth, duration: 1.2 }, '<=0.15')
          .to(whyWrap.querySelector('.home-why-cloud-overlap-item.cloud-4'), { scale: 1, opacity: 1, ease: cinematicSmooth, duration: 1.2 }, '<=0.15')
          .to(whyWrap.querySelector('.home-why-cloud-overlap-item.cloud-6'), { scale: 1, opacity: 1, ease: cinematicSmooth, duration: 1.2 }, '<=0.15')

        const textWrap = whyWrap.querySelector('.home-why-text-wrap')
        if (textWrap) {
          gsap.set(textWrap, { scale: 0.9, filter: 'blur(2px)', autoAlpha: 0.7 })
          gsap.to(textWrap, {
            scale: 1,
            filter: 'blur(0px)',
            autoAlpha: 1,
            duration: 1,
            ease: 'none',
            scrollTrigger: { trigger: textWrap, start: 'top bottom', end: 'top center', scrub: scrubVal },
          })
        }

        const items = whyWrap.querySelectorAll('.home-why-main-item')
        items.forEach((item, r) => {
          const isEven = r % 2 === 0
          const isLast = r === items.length - 1
          const xBase = isLast ? 0 : isEven ? -100 : 100
          const yBase = 100
          const tlItem = gsap.timeline({
            scrollTrigger: { trigger: item, start: 'top bottom', end: 'top center-=20%', scrub: scrubVal },
          })
          tlItem
            .fromTo(item.querySelector('.home-why-main-item-ic'), { x: xBase, y: yBase }, { x: 0, y: 0, ease: cinematicSmooth, duration: 1 }, '<=0')
            .fromTo(item.querySelector('.home-why-main-item-title'), { x: xBase * 1.5, y: yBase * 1.5 }, { x: 0, y: 0, ease: cinematicSmooth, duration: 1 }, '<=0')
            .fromTo(item.querySelector('.home-why-main-item-desc'), { x: xBase * 2, y: yBase * 2 }, { x: 0, y: 0, ease: cinematicSmooth, duration: 1 }, '<=0')
        })
      }

      return () => {
        oceanHandle?.destroy()
      }
    })

    // Mobile Why Us scroll animation (ocean zoom-out + wave + cloud backdrop + title reveal + compact pillars)
    mm.add('(max-width: 767px)', () => {
      if (!whySection) return
      whyWrap
        .querySelectorAll('.home-why-ship-img-inner img, .home-why-ocean-img.mobile img')
        .forEach((img) => img.removeAttribute('loading'))

      const tlShipMb = gsap.timeline({
        scrollTrigger: {
          trigger: whyWrap,
          start: 'top+=100vh top',
          end: 'bottom bottom',
          endTrigger: whySection,
          scrub: true,
          invalidateOnRefresh: true,
        },
      })

      const overlayMb = whyWrap.querySelector('.home-why-overlay-mb')
      const shipImg = whyWrap.querySelector('.home-why-ship-img')
      const oceanMb = whyWrap.querySelector('.home-why-ocean-img.mobile img')
      const shipWave = whyWrap.querySelector('.home-why-ship-wave')
      const cloudOverlap = whyWrap.querySelector('.home-why-cloud-overlap')
      const cloudBg = whyWrap.querySelector('.home-why-cloud-overlap-bg')
      const cloudItemsMb = whyWrap.querySelectorAll(
        '.home-why-cloud-overlap-item.cloud-1, .home-why-cloud-overlap-item.cloud-2, .home-why-cloud-overlap-item.cloud-7',
      )

      if (overlayMb) tlShipMb.to(overlayMb, { autoAlpha: 1, ease: 'linear', duration: 0.3 }, 0)
      if (shipImg) tlShipMb.fromTo(shipImg, { scale: 1 }, { scale: 0.22, ease: 'power1.inOut', duration: 1.0 }, 0)
      if (oceanMb) tlShipMb.fromTo(oceanMb, { scale: 1.45 }, { scale: 1, ease: 'power1.inOut', duration: 1.0 }, 0)
      if (shipWave) tlShipMb.fromTo(shipWave, { scale: 1.25 }, { scale: 0.35, ease: 'power1.inOut', duration: 1.0 }, 0)
      if (cloudOverlap) {
        tlShipMb.fromTo(
          cloudOverlap,
          { opacity: 0 },
          { opacity: 1, ease: cinematicSmooth, duration: 0.32 },
          0.68,
        )
      }
      if (cloudBg) {
        tlShipMb.fromTo(
          cloudBg,
          { opacity: 0 },
          { opacity: 1, ease: cinematicSmooth, duration: 0.32 },
          0.68,
        )
      }
      if (cloudItemsMb.length) {
        tlShipMb.fromTo(
          cloudItemsMb,
          { opacity: 0, scale: 1.6 },
          { opacity: 1, scale: 1, ease: cinematicSmooth, duration: 0.32 },
          0.68,
        )
      }

      const textWrap = whyWrap.querySelector('.home-why-text-wrap')
      if (textWrap) {
        gsap.set(textWrap, { scale: 0.92, autoAlpha: 0.7 })
        gsap.to(textWrap, {
          scale: 1,
          autoAlpha: 1,
          duration: 0.9,
          ease: 'none',
          scrollTrigger: { trigger: textWrap, start: 'top bottom', end: 'top center', scrub: true },
        })
      }

      const items = whyWrap.querySelectorAll('.home-why-main-item')
      items.forEach((item, r) => {
        const isEven = r % 2 === 0
        const xBase = isEven ? -24 : 24
        const yBase = 36
        const tlItem = gsap.timeline({
          scrollTrigger: { trigger: item, start: 'top bottom', end: 'top center-=20%', scrub: true },
        })
        tlItem
          .fromTo(item.querySelector('.home-why-main-item-ic'), { x: xBase, y: yBase }, { x: 0, y: 0, ease: cinematicSmooth, duration: 1 }, '<=0')
          .fromTo(item.querySelector('.home-why-main-item-title'), { x: xBase, y: yBase * 1.15 }, { x: 0, y: 0, ease: cinematicSmooth, duration: 1 }, '<=0')
          .fromTo(item.querySelector('.home-why-main-item-desc'), { x: xBase, y: yBase * 1.3 }, { x: 0, y: 0, ease: cinematicSmooth, duration: 1 }, '<=0')
      })
    })
  }

  // ════════════════════════════════════════════════════════════════
  // 5. TESTIMONIALS — PLANE FLYBY & CHEVRON CLIP-PATH (ALL VIEWPORTS)
  // ════════════════════════════════════════════════════════════════
  const testiWrap = q('.home-testi-wrap')
  if (testiWrap) {
    const testiEl = testiWrap.querySelector('.home-testi')
    if (testiEl) {
      // Desktop: Horizontal left-to-right aeroplane flyby with chevron reveal
      mm.add('(min-width: 992px)', () => {
        const tlOverlapIn = gsap.timeline({
          scrollTrigger: {
            trigger: testiEl,
            start: 'top top',
            end: () => `top+=${f(170, 'vh')} top`,
            scrub: 0.35,
            invalidateOnRefresh: true,
            fastScrollEnd: true,
          },
        })
        tlOverlapIn
          .fromTo(testiEl, { '--overlap-clip': -35 } as gsap.TweenVars, { '--overlap-clip': 135, ease: cinematicSmooth, duration: 1 } as gsap.TweenVars)
          .fromTo(testiWrap.querySelector('.home-testi-plane-inner'), { scale: 1 }, { yPercent: 0, scale: 1.25, force3D: true, ease: cinematicSmooth, duration: 1 }, '<=0')
          .fromTo(
            testiWrap.querySelector('.home-testi-plane-img-shadow'),
            { '--pos-x': -5, '--pos-y': 0, '--scale': 0.9 } as gsap.TweenVars,
            { '--pos-x': 3, '--pos-y': 2, '--scale': 0.5, ease: cinematicSmooth, duration: 1 } as gsap.TweenVars,
            '<=0',
          )
        const cloudOverlap = whyWrap?.querySelector('.home-why-cloud-overlap')
        if (cloudOverlap) {
          tlOverlapIn.fromTo(cloudOverlap, { scale: 1, yPercent: 0 }, { scale: 0.8, yPercent: -55, ease: cinematicSmooth, duration: 0.5 }, '<=0')
        }
      })

      // Tablet: Vertical bottom-to-top aeroplane flyby with chevron reveal
      mm.add('(min-width: 768px) and (max-width: 991px)', () => {
        const tlTab = gsap.timeline({
          scrollTrigger: {
            trigger: testiEl,
            start: 'top top',
            end: () => `top+=${f(155, 'vh')} top`,
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        })
        tlTab.fromTo(testiEl, { '--overlap-clip': 118 } as gsap.TweenVars, { '--overlap-clip': -22, ease: cinematicSmooth, duration: 1 } as gsap.TweenVars)
      })

      // Phone: Smooth vertical aeroplane flyby + chevron clip-path reveal
      mm.add('(max-width: 767px)', () => {
        const tlMob = gsap.timeline({
          scrollTrigger: {
            trigger: testiEl,
            start: 'top top',
            end: () => `top+=${f(145, 'vh')} top`,
            scrub: 0.3,
            invalidateOnRefresh: true,
          },
        })
        tlMob.fromTo(testiEl, { '--overlap-clip': 118 } as gsap.TweenVars, { '--overlap-clip': -22, ease: cinematicSmooth, duration: 1 } as gsap.TweenVars)
      })
    }
  }

  // ════════════════════════════════════════════════════════════════
  // 6. PARTNERS GRID — ROW PADDING & BATCH REVEAL (Home.Partners)
  // ════════════════════════════════════════════════════════════════
  const partnersWrap = q('.home-partners-wrap')
  if (partnersWrap) {
    mm.add(
      {
        isDesktop: '(min-width: 992px)',
        isTablet: '(min-width: 768px) and (max-width: 991px)',
        isMobile: '(max-width: 767px)',
      },
      (context) => {
        const { isDesktop, isMobile } = context.conditions as {
          isDesktop: boolean
          isTablet: boolean
          isMobile: boolean
        }
        partnersWrap.querySelectorAll('[data-partners-placeholder]').forEach((el) => el.remove())
        const cols = isMobile ? 2 : isDesktop ? 5 : 4
        const emptyProto = partnersWrap.querySelector('.home-partners-item.is-empty')
        if (emptyProto) {
          partnersWrap.querySelectorAll('.home-partners-list').forEach((list) => {
            const count = list.querySelectorAll('.home-partners-item:not(.is-empty)').length
            const rem = count % cols
            if (rem !== 0) {
              for (let i = 0; i < cols - rem; i++) {
                const clone = emptyProto.cloneNode(true) as HTMLElement
                clone.setAttribute('data-partners-placeholder', '')
                list.appendChild(clone)
              }
            }
          })
        }

        const tiles = partnersWrap.querySelectorAll('.home-partners-item')
        if (tiles.length) {
          gsap.set(tiles, { autoAlpha: 0, y: f(45, 'rem') })
          ScrollTrigger.batch(tiles, {
            start: 'top 88%',
            batchMax: isDesktop ? 5 : 4,
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.1, ease: 'power3.out' })
            },
          })
        }
      },
    )
  }

  // ════════════════════════════════════════════════════════════════
  // 7. INSIGHTS — CURSOR-FOLLOWING THUMBNAIL PREVIEW (Home.Insight)
  // ════════════════════════════════════════════════════════════════
  const insWrap = q('.home-ins-wrap')
  if (insWrap) {
    const insItems = Array.from(insWrap.querySelectorAll('.home-ins-cms-item')) as HTMLElement[]
    const insThumbs = Array.from(insWrap.querySelectorAll('.home-ins-cms-thumb-item')) as HTMLElement[]
    if (insThumbs.length && !insThumbs.some((t) => t.classList.contains('active'))) {
      insThumbs[0].classList.add('active')
      insItems[0]?.classList.add('active')
    }
    insItems.forEach((item, idx) => {
      const fn = () => {
        insThumbs.forEach((t, j) => t.classList.toggle('active', j === idx))
        insItems.forEach((it, j) => it.classList.toggle('active', j === idx))
      }
      item.addEventListener('mouseenter', fn)
      cleanups.push(() => item.removeEventListener('mouseenter', fn))
    })

    const followEl = insWrap.querySelector('[data-follow-cursor-el]') as HTMLElement | null
    const followWrap = insWrap.querySelector('[data-follow-cursor-wrap]') as HTMLElement | null
    if (followEl && followWrap) {
      mm.add('(min-width: 992px)', () => {
        let targetY = 0
        let curY = 0
        const onMove = (e: MouseEvent) => {
          const r = followWrap.getBoundingClientRect()
          targetY = Math.max(0, Math.min(r.height - followEl.offsetHeight, e.clientY - r.top - followEl.offsetHeight / 2))
        }
        const tick = () => {
          curY += (targetY - curY) * 0.25
          gsap.set(followEl, { y: curY })
        }
        followWrap.addEventListener('mousemove', onMove)
        gsap.ticker.add(tick)
        return () => {
          followWrap.removeEventListener('mousemove', onMove)
          gsap.ticker.remove(tick)
        }
      })
    }
  }

  // ════════════════════════════════════════════════════════════════
  // 8. FAQ ACCORDION (Home.Faq)
  // ════════════════════════════════════════════════════════════════
  const faqWrap = q('.home-faq-wrap')
  if (faqWrap) {
    const items = Array.from(faqWrap.querySelectorAll('.home-faq-main-item')) as HTMLElement[]
    items.forEach((item) => {
      const ans = item.querySelector('.home-faq-main-item-ans') as HTMLElement | null
      if (ans && !item.classList.contains('active')) {
        ans.style.maxHeight = '0px'
        ans.style.opacity = '0'
      }
      const onClick = () => {
        const wasActive = item.classList.contains('active')
        items.forEach((other) => {
          other.classList.remove('active')
          const oa = other.querySelector('.home-faq-main-item-ans') as HTMLElement | null
          if (oa) {
            oa.style.maxHeight = '0px'
            oa.style.opacity = '0'
          }
        })
        if (!wasActive && ans) {
          item.classList.add('active')
          ans.style.maxHeight = `${ans.scrollHeight + 40}px`
          ans.style.opacity = '1'
        }
        window.setTimeout(() => {
          opts.resizeLenis()
          ScrollTrigger.refresh(true)
        }, 220)
      }
      item.addEventListener('click', onClick)
      cleanups.push(() => item.removeEventListener('click', onClick))
    })
  }

  // ════════════════════════════════════════════════════════════════
  // 9. CTA — 6 STAGGERED CONCENTRIC RADAR RINGS
  // ════════════════════════════════════════════════════════════════
  const ctaCircs = q('.cta-circs')
  if (ctaCircs) {
    const firstCirc = ctaCircs.querySelector('.cta-circ') as HTMLElement | null
    if (firstCirc && ctaCircs.querySelectorAll('.cta-circ').length < 6) {
      const needed = 6 - ctaCircs.querySelectorAll('.cta-circ').length
      for (let i = 0; i < needed; i++) {
        ctaCircs.appendChild(firstCirc.cloneNode(true))
      }
    }
    const allCircs = ctaCircs.querySelectorAll('.cta-circ')
    const delays = ['0s', '-2.5s', '-5s', '-7.5s', '-10s', '-12.5s']
    allCircs.forEach((c, idx) => {
      c.classList.add('anim-wave')
      ;(c as HTMLElement).style.animationDelay = delays[idx % delays.length]
    })
  }

  // Debounced resize handler for 3D factory stage & ScrollTrigger recalculation
  let resizeTimer: number | null = null
  const onResize = () => {
    factoryResize?.()
    if (resizeTimer) window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      ScrollTrigger.refresh(true)
    }, 180)
  }
  window.addEventListener('resize', onResize)
  cleanups.push(() => {
    if (resizeTimer) window.clearTimeout(resizeTimer)
    window.removeEventListener('resize', onResize)
  })

  // Refresh ScrollTrigger once DOM images settle
  const refreshTimer = window.setTimeout(() => {
    ScrollTrigger.refresh()
  }, 450)
  cleanups.push(() => window.clearTimeout(refreshTimer))

  return {
    playHeroOnce,
    destroy: () => {
      timelines.forEach((t) => {
        t.kill()
      })
      ScrollTrigger.getAll().forEach((st) => st.kill())
      cleanups.forEach((fn) => fn())
    },
  }
}
