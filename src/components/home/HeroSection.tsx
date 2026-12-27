import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { UC_IMAGES } from '../../data/unitedCarriersAssets'
import { HeroGlobe3D } from '../three/HeroGlobe3D'

gsap.registerPlugin(ScrollTrigger)

interface HeroSectionProps {
  heroReady: boolean
}

export const HeroSection: React.FC<HeroSectionProps> = ({ heroReady }) => {
  const sectionRef = useRef<HTMLElement>(null)
  const globeRef = useRef<HTMLDivElement>(null)
  const starRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const globe = globeRef.current
    if (!section || !globe) return

    const ctx = gsap.context(() => {
      if (heroReady) {
        gsap.fromTo(
          globe,
          { scale: 0.44, xPercent: 18, autoAlpha: 0 },
          { scale: 1, xPercent: 0, autoAlpha: 1, duration: 1.05, ease: 'expo.out' },
        )
        gsap.fromTo(
          section.querySelectorAll('.uc-hero-reveal'),
          { y: 36, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            stagger: 0.09,
            ease: 'power3.out',
            delay: 0.14,
          },
        )
      }

      // Scroll exit dim & fade (exact Home.Hero.animationScrub)
      gsap.to(globe, {
        autoAlpha: 0.08,
        filter: 'brightness(0.2)',
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top-=15%',
          end: 'bottom top',
          scrub: true,
        },
      })

      if (starRef.current) {
        gsap.fromTo(
          starRef.current,
          { opacity: 0.18, scale: 1 },
          {
            opacity: 0,
            scale: 1.12,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top-=15%',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [heroReady])

  return (
    <section
      ref={sectionRef}
      data-header-theme="dark"
      className="relative min-h-[115vh] w-full overflow-hidden bg-[#000000] text-white"
    >
      {/* Starfield & Ambient Glow Layers */}
      <img
        ref={starRef}
        src={UC_IMAGES.heroStar}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.18]"
      />
      <img
        src={UC_IMAGES.heroBlur}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] w-full object-cover opacity-55 mix-blend-screen"
      />
      <img
        src={UC_IMAGES.heroGlobeBlur}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8%] top-[8%] h-[78vh] w-[78vh] object-contain opacity-60 blur-[2px]"
      />

      {/* Sticky Hero Viewport */}
      <div className="sticky top-0 flex min-h-screen w-full items-center pt-28 pb-16 lg:pt-32">
        <div className="mx-auto grid w-full max-w-[1728px] grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12 lg:px-10">
          {/* Left Copy Column */}
          <div className="relative z-20 lg:col-span-6">
            <p className="uc-hero-reveal uc-mono-label mb-5 inline-flex items-center gap-2.5 text-xs text-white/75">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5500]" />
              One operator
            </p>

            <h1 className="uc-hero-reveal uc-h1 text-white">
              Every
              <br />
              leg of the
              <br />
              journey
            </h1>

            <p className="uc-hero-reveal mt-6 max-w-[460px] text-base leading-relaxed text-white/72 sm:text-lg">
              Freight forwarding, land transport, and customs brokerage, unified across APAC under one accountable team.
            </p>

            <div className="uc-hero-reveal mt-9 flex flex-wrap items-center gap-3.5">
              <Link to="/contact" className="uc-btn uc-btn-white">
                <span className="uc-roll-text">
                  <span>Talk with us</span>
                  <span>Talk with us</span>
                </span>
              </Link>
              <Link to="/services" className="uc-btn uc-btn-ghost-dark">
                <span className="uc-roll-text">
                  <span>Our services</span>
                  <span>Our services</span>
                </span>
              </Link>
            </div>
          </div>

          {/* Right 3D Dotted Globe */}
          <div className="relative z-10 flex items-center justify-center lg:col-span-6">
            <div
              ref={globeRef}
              className="relative w-full max-w-[680px] lg:w-[62vw] lg:max-w-[820px] lg:-mr-[12vw]"
            >
              <HeroGlobe3D />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Overlap Curve Blur into Light Intro Section */}
      <img
        src={UC_IMAGES.introBlurBlack}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] z-20 h-40 w-full object-cover opacity-90"
      />
    </section>
  )
}
