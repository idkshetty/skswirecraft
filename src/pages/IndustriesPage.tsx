import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, X } from 'lucide-react'
import { INDUSTRIES_LIST, type IndustryItem } from '../data/unitedCarriersContent'
import { CtaBanner } from '../components/home/CtaBanner'
import { useLenis } from '../components/motion/SmoothScrollProvider'

export const IndustriesPage: React.FC = () => {
  const [selected, setSelected] = useState<IndustryItem | null>(null)
  const { stop, start } = useLenis()

  useEffect(() => {
    if (selected) stop()
    else start()
    return () => start()
  }, [selected, stop, start])

  return (
    <div className="bg-[#FFFFFF] text-[#111111]">
      {/* Hero */}
      <section data-header-theme="dark" className="bg-[#111111] px-6 pb-20 pt-36 text-white lg:px-10 lg:pt-44">
        <div className="mx-auto max-w-[1728px]">
          <p className="uc-mono-label mb-4 text-xs text-[#FF5500]">Our Expertise</p>
          <h1 className="uc-h1">Industries</h1>
          <div className="mt-10 grid grid-cols-1 gap-6 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <p className="text-sm text-white/75">
              SKS Wirecraft builds where electrical integrity is mission-critical and zero defects are non-negotiable.
            </p>
            <p className="text-sm text-white/75">
              Automotive &amp; EV, Medical Devices, Consumer Electronics, Defence Electronics, and Industrial Automation.
            </p>
            <p className="text-sm text-white/75">
              Engineering expertise drawn from Molex and Bosch ensures every harness meets stringent OEM standards.
            </p>
            <p className="text-sm text-white/75">
              From concept drawings and rapid prototypes to volume production, every assembly is tested before dispatch.
            </p>
          </div>
          <p className="uc-mono-label mt-10 text-[10px] text-white/45">
            Scroll to explore ↓
          </p>
        </div>
      </section>

      {/* 12 Industry Cards */}
      <section data-header-theme="light" className="px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-[1728px]">
          <div className="mb-14 max-w-[680px]">
            <p className="uc-mono-label mb-2 text-[11px] text-[#FF5500]">Our industries</p>
            <h2 className="uc-h2">We know your industry</h2>
            <p className="mt-4 text-base text-[#111111]/70">
              Every sector demands unique routing, insulation, shielding, and compliance standards. Click any industry below to explore our wire harness &amp; PDU programs.
            </p>
          </div>

          <div className="grid grid-cols-1 border-l border-t border-[#111111]/12 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES_LIST.map((item) => (
              <button
                key={item.index}
                type="button"
                onClick={() => setSelected(item)}
                className="group flex flex-col justify-between border-b border-r border-[#111111]/12 bg-white p-8 text-left transition-colors hover:bg-[#111111] hover:text-white"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#FF5500]">{item.index}</span>
                    <ArrowUpRight className="h-5 w-5 opacity-40 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100" />
                  </div>
                  <h3 className="uc-h4 mt-10">{item.title}</h3>
                </div>
                <p className="mt-4 text-sm text-[#111111]/65 group-hover:text-white/75">
                  {item.subtitle}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Slide-Over Detail Drawer */}
      <div
        className={`fixed inset-0 z-[200] transition-opacity duration-300 ${
          selected ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!selected}
      >
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        />
        <aside
          data-lenis-prevent
          className={`absolute right-0 top-0 flex h-full w-full max-w-[540px] flex-col justify-between overflow-y-auto bg-[#FFFFFF] p-8 text-[#111111] shadow-2xl transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            selected ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {selected && (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-[#111111]/12 pb-5">
                  <span className="font-mono text-sm text-[#FF5500]">{selected.index}</span>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#111111]/20 hover:bg-[#111111] hover:text-white transition-colors"
                    aria-label="Close industry details"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h2 className="uc-h2 mt-8">{selected.title}</h2>
                <p className="mt-3 font-heading text-lg font-bold uppercase text-[#111111]/75">
                  {selected.subtitle}
                </p>
                <p className="mt-5 text-base leading-relaxed text-[#111111]/75">
                  {selected.description}
                </p>

                <div className="mt-10 border-t border-[#111111]/12 pt-6">
                  <p className="uc-mono-label mb-4 text-[11px] text-[#FF5500]">
                    Why choose us
                  </p>
                  <ul className="space-y-3">
                    {selected.whyChooseUs.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-3 text-sm leading-relaxed">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5500]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-10 border-t border-[#111111]/12 pt-6">
                <Link
                  to="/contact"
                  onClick={() => setSelected(null)}
                  className="uc-btn uc-btn-black w-full"
                >
                  Work with us
                </Link>
              </div>
            </>
          )}
        </aside>
      </div>

      <CtaBanner />
    </div>
  )
}
