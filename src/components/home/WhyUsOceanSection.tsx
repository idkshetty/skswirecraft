import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'
import { UC_IMAGES } from '../../data/unitedCarriersAssets'
import { WHY_US_PILLARS } from '../../data/unitedCarriersContent'
import { OceanScene3D, type OceanControls } from '../three/OceanScene3D'

gsap.registerPlugin(ScrollTrigger, CustomEase)

const OVERLAY_SCALE_START = 1 / 0.082

export const WhyUsOceanSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const shipWrapRef = useRef<HTMLDivElement>(null)
  const shipInnerRef = useRef<HTMLDivElement>(null)
  const cloudOverlapRef = useRef<HTMLDivElement>(null)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  )

  const oceanControlsRef = useRef<OceanControls>({
    fov: 35,
    zoomFactor: 8,
    wakeCenterY: -0.5,
    wakeSpeed: 50,
    wakeIntensity: 0.4,
    wakeWidth: 2.2,
    height: 1.7,
    overlayScale: OVERLAY_SCALE_START,
    overlayStrength: 1,
    overlayBrightness: 1.8,
    overlaySaturation: 1.2,
    radialGlowStrength: 1,
    sunHighlightKnee: 0.25,
    sunHighlightCompression: 4,
    wakeSmoothing: 0.55,
  })

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const silk = CustomEase.create('cinematicSilk', '0.45, 0.05, 0.55, 0.95')
    const smooth = CustomEase.create('cinematicSmooth', '0.25, 0.1, 0.25, 1')

    const ctx = gsap.context(() => {
      // Infinite ship bobbing modulating GPU wakeIntensity
      const bob = { xPercent: 0, yPercent: 0, wakeForce: 0 }
      gsap
        .timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
        .to(bob, {
          xPercent: 0.6,
          yPercent: -1.2,
          wakeForce: 0,
          duration: 2.4,
          onUpdate: () => {
            if (shipInnerRef.current) {
              gsap.set(shipInnerRef.current, { xPercent: bob.xPercent, yPercent: bob.yPercent })
            }
            oceanControlsRef.current.wakeIntensity = 0.4 + 0.045 * bob.wakeForce
          },
        })
        .to(bob, {
          xPercent: -0.45,
          yPercent: 2,
          wakeForce: 0.6,
          duration: 2.7,
          onUpdate: () => {
            if (shipInnerRef.current) {
              gsap.set(shipInnerRef.current, { xPercent: bob.xPercent, yPercent: bob.yPercent })
            }
            oceanControlsRef.current.wakeIntensity = 0.4 + 0.045 * bob.wakeForce
          },
        })

      // Aerial zoom-out scrubbing camera + ship scale + wake height + overlay scale
      const minDistance = window.innerWidth > 991 ? 8 : 12
      const zoomState = { scale: 1, fov: 35, overlayScale: OVERLAY_SCALE_START }

      gsap
        .timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1,
          },
        })
        .fromTo(
          shipWrapRef.current,
          { scale: 1 },
          { scale: isMobile ? 0.18 : 0.082, ease: silk, duration: 1 },
          0,
        )
        .fromTo(
          zoomState,
          { scale: 1, fov: 35, overlayScale: OVERLAY_SCALE_START },
          {
            scale: 0.082,
            fov: 50,
            overlayScale: 1,
            ease: silk,
            duration: 1,
            onUpdate: () => {
              oceanControlsRef.current.zoomFactor = minDistance / zoomState.scale
              oceanControlsRef.current.fov = zoomState.fov
              oceanControlsRef.current.height = 2.5 - 0.8 * zoomState.scale
              oceanControlsRef.current.overlayScale = zoomState.overlayScale
            },
          },
          0,
        )

      // 5 Value Pillars alternating left/right parallax entries
      el.querySelectorAll('.uc-why-item').forEach((card, r) => {
        const isEven = r % 2 === 0
        const isLast = !isMobile && r === WHY_US_PILLARS.length - 1
        gsap
          .timeline({
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'top center-=10%',
              scrub: 1,
            },
          })
          .fromTo(
            card.querySelector('.uc-why-ic'),
            { x: isLast ? 0 : isEven ? -80 : 80, y: 80, autoAlpha: 0.2 },
            { x: 0, y: 0, autoAlpha: 1, ease: smooth, duration: 1 },
            0,
          )
          .fromTo(
            card.querySelector('.uc-why-title'),
            { x: isLast ? 0 : isEven ? -120 : 120, y: 120, autoAlpha: 0.2 },
            { x: 0, y: 0, autoAlpha: 1, ease: smooth, duration: 1 },
            0,
          )
          .fromTo(
            card.querySelector('.uc-why-desc'),
            { x: isLast ? 0 : isEven ? -160 : 160, y: 160, autoAlpha: 0.2 },
            { x: 0, y: 0, autoAlpha: 1, ease: smooth, duration: 1 },
            0,
          )
      })

      // 7-Layer Volumetric Cloud Breakthrough transitioning ocean blue -> bright sky white
      if (cloudOverlapRef.current) {
        const overlap = cloudOverlapRef.current
        const clouds = overlap.querySelectorAll('.uc-cloud-layer')
        const bgWhite = overlap.querySelector('.uc-cloud-white-bg')
        const initialScales = [8, 5, 5, 2, 5, 4, 5]

        gsap.set(overlap, { opacity: 0 })
        gsap.set(bgWhite, { opacity: 0 })
        clouds.forEach((c, i) => gsap.set(c, { scale: initialScales[i] ?? 4, opacity: 0 }))

        const tlCloud = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: '62% top',
            end: 'bottom top',
            scrub: 1,
          },
        })

        tlCloud
          .to(overlap, { opacity: 1, duration: 0.4, ease: smooth }, 0)
          .to(bgWhite, { opacity: 1, duration: 0.85, ease: smooth }, 0.15)
        clouds.forEach((c, i) => {
          tlCloud.to(
            c,
            { scale: 1, opacity: 1, duration: 0.9, ease: smooth },
            0.05 + i * 0.06,
          )
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [isMobile])

  return (
    <section
      ref={sectionRef}
      data-header-theme="dark"
      className="relative min-h-[420vh] w-full bg-[#021436] text-white"
    >
      {/* Sticky Full-Viewport 3D GPU Ocean + Ship + Clouds */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {!isMobile ? (
          <OceanScene3D controlsRef={oceanControlsRef} className="absolute inset-0" />
        ) : (
          <div className="absolute inset-0 bg-[#021436]">
            <video
              autoPlay
              loop
              muted
              playsInline
              poster={UC_IMAGES.oceanMobileFallback}
              className="h-full w-full object-cover opacity-85"
            >
              <source src={UC_IMAGES.oceanVideoWebm} type="video/webm" />
              <source src={UC_IMAGES.oceanVideoMp4} type="video/mp4" />
            </video>
          </div>
        )}

        {/* Top-Down Cargo Ship Overlay Pinned Over GPU Wake */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div ref={shipWrapRef} className="relative h-[58vh] w-auto will-change-transform">
            <div ref={shipInnerRef} className="relative h-full w-auto">
              <img
                src={UC_IMAGES.shipBot}
                alt=""
                className="absolute inset-0 h-full w-auto object-contain opacity-90"
              />
              <img
                src={UC_IMAGES.shipTop}
                alt="Aerial view of a cargo ship loaded with shipping containers"
                className="relative h-full w-auto object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]"
              />
            </div>
          </div>
        </div>

        {/* 7-Layer Volumetric Cloud Breakthrough Overlay */}
        <div
          ref={cloudOverlapRef}
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          <div className="uc-cloud-white-bg absolute inset-0 bg-gradient-to-b from-white/75 via-white/95 to-white" />
          <img
            src={UC_IMAGES.cloudLeft}
            alt=""
            className="uc-cloud-layer absolute -left-[12%] -top-[10%] w-[65vw] opacity-0 will-change-transform"
          />
          <img
            src={UC_IMAGES.cloudRight}
            alt=""
            className="uc-cloud-layer absolute -right-[12%] -top-[6%] w-[62vw] opacity-0 will-change-transform"
          />
          <img
            src={UC_IMAGES.cloudTemplate}
            alt=""
            className="uc-cloud-layer absolute left-[15%] top-[12%] w-[58vw] opacity-0 will-change-transform"
          />
          <img
            src={UC_IMAGES.cloudBottom}
            alt=""
            className="uc-cloud-layer absolute -bottom-[12%] left-[5%] w-[85vw] opacity-0 will-change-transform"
          />
          <img
            src={UC_IMAGES.cloudTemplate}
            alt=""
            className="uc-cloud-layer absolute right-[10%] bottom-[12%] w-[55vw] opacity-0 will-change-transform"
          />
          <img
            src={UC_IMAGES.cloudLeft}
            alt=""
            className="uc-cloud-layer absolute left-[25%] top-[34%] w-[52vw] opacity-0 will-change-transform"
          />
          <img
            src={UC_IMAGES.cloudRight}
            alt=""
            className="uc-cloud-layer absolute left-[5%] bottom-[22%] w-[68vw] opacity-0 will-change-transform"
          />
        </div>
      </div>

      {/* Scrolling Value Proposition Overlay */}
      <div className="relative z-20 -mt-[85vh] mx-auto max-w-[1728px] px-6 pb-[70vh] lg:px-10">
        <div className="mx-auto max-w-[780px] text-center mb-36">
          <p className="uc-mono-label mb-4 text-[11px] text-[#FF5500]">
            Why us
          </p>
          <h2 className="uc-h1 text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
            Logistics that works as hard as you do.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-24 md:grid-cols-2 md:gap-x-28 md:gap-y-32">
          {WHY_US_PILLARS.map((pillar, idx) => {
            const isLast = idx === WHY_US_PILLARS.length - 1
            return (
              <div
                key={pillar.title}
                className={`uc-why-item rounded-sm border border-white/15 bg-[#021436]/58 p-8 backdrop-blur-md ${
                  isLast ? 'md:col-span-2 md:mx-auto md:max-w-[540px] md:text-center' : ''
                }`}
              >
                <img
                  src={pillar.iconUrl}
                  alt=""
                  className={`uc-why-ic h-12 w-12 object-contain ${isLast ? 'mx-auto' : ''}`}
                />
                <h3 className="uc-why-title uc-h4 mt-6 text-white">
                  {pillar.title}
                </h3>
                <p className="uc-why-desc mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                  {pillar.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
