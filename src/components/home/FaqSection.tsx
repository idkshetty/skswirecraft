import React, { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { HOME_FAQS } from '../../data/unitedCarriersContent'
import { useLenis } from '../motion/SmoothScrollProvider'

export const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0)
  const { resize } = useLenis()

  const toggle = (idx: number) => {
    setOpenIdx((prev) => (prev === idx ? null : idx))
    window.setTimeout(() => resize(), 240)
  }

  return (
    <section
      data-header-theme="light"
      className="relative bg-[#FFFFFF] py-24 text-[#111111] lg:py-32"
    >
      <div className="mx-auto grid max-w-[1728px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:px-10">
        {/* Sticky Left Column */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <h2 className="uc-h2 text-[#111111]">F.A.Q</h2>
            <p className="mt-4 max-w-[340px] text-base leading-relaxed text-[#111111]/70">
              Straightforward answers, so you can move forward with confidence.
            </p>
            <div className="mt-10 border-t border-[#111111]/12 pt-6 text-sm text-[#111111]/70">
              <p>Still have questions? Our team is here to help.</p>
              <a
                href="mailto:contact@unitedcarriers.com"
                className="mt-2 inline-block font-mono text-xs uppercase tracking-[0.06em] text-[#FF5500] hover:underline"
              >
                Email us →
              </a>
            </div>
          </div>
        </div>

        {/* Right 8-Item Accordion */}
        <div className="divide-y divide-[#111111]/12 border-y border-[#111111]/12 lg:col-span-8">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx
            return (
              <div key={item.q} className="group">
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left transition-colors hover:text-[#FF5500]"
                  aria-expanded={isOpen}
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[11px] text-[#111111]/35">
                      0{idx + 1}
                    </span>
                    <span className="font-heading text-lg font-bold uppercase sm:text-xl">
                      {item.q}
                    </span>
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#111111]/20 transition-colors group-hover:border-[#FF5500]">
                    {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen ? 'grid-rows-[1fr] pb-6 opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[680px] pl-8 text-sm leading-relaxed text-[#111111]/72 sm:text-base">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
