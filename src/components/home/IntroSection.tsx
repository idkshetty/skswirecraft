import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { UC_IMAGES } from '../../data/unitedCarriersAssets'
import { INTRO_STATS } from '../../data/unitedCarriersContent'

gsap.registerPlugin(ScrollTrigger)

export const IntroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll('.uc-intro-reveal'), {
        y: 36,
        autoAlpha: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 76%', once: true },
      })

      gsap.fromTo(
        el.querySelector('.uc-intro-line'),
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el.querySelector('.uc-intro-line'), start: 'top 85%', once: true },
        },
      )

      // Exact GSAP Count-up for 2,500+, 98.2%, 8+
      el.querySelectorAll<HTMLElement>('[data-uc-count]').forEach((node) => {
        const target = parseFloat(node.dataset.ucCount || '0')
        const decimals = parseInt(node.dataset.decimals || '0', 10)
        const suffix = node.dataset.suffix || ''
        const obj = { val: 0 }
        gsap.to(obj, {
          val: target,
          duration: 1.25,
          ease: 'power1.out',
          scrollTrigger: { trigger: node.closest('.uc-stat-item'), start: 'top 85%', once: true },
          onUpdate: () => {
            const formatted =
              decimals > 0
                ? obj.val.toFixed(decimals)
                : Math.round(obj.val).toLocaleString('en-US')
            node.textContent = `${formatted}${suffix}`
          },
        })
      })

      gsap.from(el.querySelectorAll('.uc-stat-item'), {
        y: 44,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: { trigger: el.querySelector('.uc-stats-grid'), start: 'top 84%', once: true },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      data-header-theme="light"
      className="relative z-10 -mt-12 rounded-t-[2.2rem] bg-[#FFFFFF] pb-24 pt-20 text-[#111111] lg:-mt-16 lg:rounded-t-[3rem] lg:pb-32 lg:pt-28"
    >
      <div className="mx-auto max-w-[1728px] px-6 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="uc-intro-reveal uc-h2 text-[#111111]">
              We move freight.
              <br />
              We own
              <br />
              the outcome.
            </h2>

            <div className="uc-intro-reveal mt-8 max-w-[540px] space-y-5 text-base leading-relaxed text-[#111111]/78 sm:text-lg">
              <p>
                With every service under one roof and one accountable team, your supply chain moves the way your business demands: predictably, transparently, and without excuses.
              </p>
              <p>
                That means no finger-pointing between vendors. No delays lost in handoffs. Just one team, accountable from origin to destination.
              </p>
            </div>

            <div className="uc-intro-reveal mt-9">
              <Link to="/about" className="uc-btn uc-btn-ghost-light">
                <span className="uc-roll-text">
                  <span>Learn more about us</span>
                  <span>Learn more about us</span>
                </span>
              </Link>
            </div>
          </div>

          <div className="uc-intro-reveal lg:col-span-5">
            <div className="overflow-hidden rounded-sm bg-[#F4F4F4]">
              <img
                src={UC_IMAGES.introThumb}
                alt="Curved elevated highway lanes with vehicles driving above green trees and water"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        {/* Sub-label & Animated Divider */}
        <div className="mt-20 lg:mt-28">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <p className="uc-mono-label shrink-0 text-[11px] text-[#111111]/60">
              From countless journeys, clarity emerges
            </p>
            <div className="uc-intro-line h-px w-full bg-[#111111]/15" />
          </div>

          {/* 3 Oversized KPIs */}
          <div className="uc-stats-grid mt-12 grid grid-cols-1 divide-y divide-[#111111]/12 md:grid-cols-3 md:divide-x md:divide-y-0">
            {INTRO_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`uc-stat-item flex flex-col justify-between py-8 md:py-4 ${
                  idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'
                }`}
              >
                <div
                  data-uc-count={stat.target}
                  data-decimals={stat.decimals}
                  data-suffix={stat.suffix}
                  className="uc-h0 tabular-nums text-[#111111]"
                >
                  {stat.display}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#111111]/12 pt-4">
                  <span className="text-sm font-medium text-[#111111]/75 sm:text-base">
                    {stat.label}
                  </span>
                  <span className="font-mono text-[10px] text-[#FF5500]">
                    0{idx + 1}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
