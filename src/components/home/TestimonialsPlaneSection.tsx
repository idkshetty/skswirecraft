import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'
import { UC_IMAGES } from '../../data/unitedCarriersAssets'
import { TESTIMONIALS } from '../../data/unitedCarriersContent'

gsap.registerPlugin(ScrollTrigger, CustomEase)

export const TestimonialsPlaneSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const planeRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLImageElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const smooth = CustomEase.create('cinematicSmooth', '0.25, 0.1, 0.25, 1')

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 25%',
            end: 'bottom 85%',
            scrub: true,
          },
        })

        if (contentRef.current) {
          tl.fromTo(
            contentRef.current,
            { '--overlap-clip': -60 } as gsap.TweenVars,
            { '--overlap-clip': 160, ease: smooth, duration: 0.75 } as gsap.TweenVars,
            0,
          )
        }

        if (planeRef.current) {
          tl.fromTo(
            planeRef.current,
            { scale: 0.9, yPercent: 60, autoAlpha: 1 },
            { scale: 1.32, yPercent: -120, autoAlpha: 0, ease: smooth, duration: 1 },
            0,
          )
        }

        if (shadowRef.current) {
          tl.fromTo(
            shadowRef.current,
            { '--pos-x': -5, '--pos-y': 0, '--scale': 0.9 } as gsap.TweenVars,
            { '--pos-x': 3, '--pos-y': 2, '--scale': 0.5, ease: smooth, duration: 1 } as gsap.TweenVars,
            0,
          )
        }
      })

      gsap.from(el.querySelectorAll('.uc-testi-card'), {
        y: 36,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: el.querySelector('.uc-testi-grid'), start: 'top 80%', once: true },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      data-header-theme="light"
      className="relative min-h-[165vh] w-full overflow-x-clip bg-[#FFFFFF] text-[#111111]"
    >
      {/* Scoped Sticky Overhead Cargo Plane Flyby */}
      <div className="pointer-events-none sticky top-0 z-30 hidden h-screen w-full items-center justify-center overflow-hidden md:flex">
        <div
          ref={planeRef}
          className="relative w-[88vw] max-w-[1320px] will-change-transform"
        >
          <img
            ref={shadowRef}
            src={UC_IMAGES.planeShadow}
            alt=""
            className="uc-testi-plane-shadow absolute inset-0 w-full h-auto object-contain"
          />
          <img
            src={UC_IMAGES.planeMain}
            alt="Top view of a white commercial cargo airplane"
            className="relative w-full h-auto object-contain"
          />
        </div>
      </div>

      {/* Main Testimonials Content */}
      <div
        ref={contentRef}
        className="uc-testi-clip-content relative z-10 mx-auto max-w-[1728px] px-6 py-24 md:-mt-[92vh] lg:px-10 lg:py-32"
        style={{ ['--overlap-clip' as string]: 160 }}
      >
        <div className="max-w-[760px]">
          <p className="uc-mono-label mb-3 text-[11px] text-[#FF5500]">
            Testimonials
          </p>
          <h2 className="uc-h2 text-[#111111]">
            Trusted
            <br />
            by businesses
            <br />
            across APAC
          </h2>
          <p className="mt-5 max-w-[540px] text-base leading-relaxed text-[#111111]/72 sm:text-lg">
            From first-time importers to high-volume shippers, our customers keep coming back because we treat their freight like our own.
          </p>
        </div>

        <div className="uc-testi-grid mt-16 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.name}
              className="uc-testi-card flex flex-col justify-between rounded-sm border border-[#111111]/12 bg-[#F8F8F8]/95 p-8"
            >
              <p className="text-sm leading-relaxed text-[#111111]/84 sm:text-[15px]">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="mt-8 flex items-center gap-4 border-t border-[#111111]/10 pt-5">
                <img
                  src={t.avatarUrl}
                  alt={t.name}
                  className="h-12 w-12 rounded-full object-cover grayscale"
                  loading="lazy"
                />
                <div>
                  <p className="font-heading text-base font-bold uppercase text-[#111111]">
                    {t.name}
                  </p>
                  <p className="text-xs leading-snug text-[#111111]/60">
                    {t.role}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
