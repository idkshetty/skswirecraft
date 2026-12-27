import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  AIRLINE_PARTNERS,
  SHIPPING_PARTNERS,
  UC_IMAGES,
  type PartnerLogo,
} from '../../data/unitedCarriersAssets'

gsap.registerPlugin(ScrollTrigger)

const PartnerGroup: React.FC<{ label: string; title: string; items: PartnerLogo[]; cols: number }> = ({
  label,
  title,
  items,
  cols,
}) => {
  const remainder = items.length % cols
  const emptySlots = remainder === 0 ? 0 : cols - remainder

  return (
    <div className="mt-14 first:mt-0">
      <div className="mb-6 flex items-baseline justify-between border-b border-[#111111]/12 pb-4">
        <p className="uc-mono-label text-[11px] text-[#111111]/55">{label}</p>
        <h3 className="uc-h4 text-[#111111]">{title}</h3>
      </div>

      <div className="grid grid-cols-2 border-l border-t border-[#111111]/12 md:grid-cols-4 lg:grid-cols-5">
        {items.map((partner) => (
          <div
            key={partner.name}
            className="uc-partner-tile group relative flex aspect-[16/10] items-center justify-center border-b border-r border-[#111111]/12 bg-white/80 p-6 backdrop-blur-xs transition-colors duration-300 hover:bg-white"
            title={partner.name}
          >
            <img
              src={partner.defaultUrl}
              alt={partner.name}
              loading="lazy"
              className="max-h-10 max-w-[78%] object-contain opacity-100 transition-opacity duration-300 group-hover:opacity-0"
            />
            <img
              src={partner.hoverUrl}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute max-h-10 max-w-[78%] object-contain opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          </div>
        ))}

        {Array.from({ length: emptySlots }).map((_, i) => (
          <div
            key={`empty-${i}`}
            aria-hidden="true"
            className="border-b border-r border-[#111111]/12 bg-white/35"
          />
        ))}
      </div>
    </div>
  )
}

export const PartnersGridSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const [cols, setCols] = useState(5)

  useEffect(() => {
    const updateCols = () => {
      if (window.innerWidth < 768) setCols(2)
      else if (window.innerWidth < 1024) setCols(4)
      else setCols(5)
    }
    updateCols()
    window.addEventListener('resize', updateCols)
    return () => window.removeEventListener('resize', updateCols)
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const ctx = gsap.context(() => {
      const tiles = el.querySelectorAll('.uc-partner-tile')
      gsap.set(tiles, { autoAlpha: 0, y: 24 })
      ScrollTrigger.batch(tiles, {
        start: 'top 88%',
        batchMax: 5,
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
          })
        },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [cols])

  return (
    <section
      ref={sectionRef}
      data-header-theme="light"
      className="relative overflow-hidden bg-[#F4F4F4] py-24 text-[#111111] lg:py-32"
    >
      <img
        src={UC_IMAGES.partnersBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
        loading="lazy"
      />

      <div className="relative z-10 mx-auto max-w-[1728px] px-6 lg:px-10">
        <PartnerGroup label="Our partners" title="Airlines" items={AIRLINE_PARTNERS} cols={cols} />
        <PartnerGroup
          label="Our partners"
          title="Shipping lines"
          items={SHIPPING_PARTNERS}
          cols={cols}
        />
      </div>
    </section>
  )
}
