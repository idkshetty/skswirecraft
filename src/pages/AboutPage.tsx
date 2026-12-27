import React, { useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import {
  ABOUT_DIFFERENCE,
  ABOUT_FAQ_CATEGORIES,
  ABOUT_VALUES,
  ABOUT_VMS,
  LEADERSHIP_TEAM,
} from '../data/unitedCarriersContent'
import { CtaBanner } from '../components/home/CtaBanner'
import { assetUrl } from '../utils/assetUrl'

const ECOSYSTEM_BADGES = ['Molex', 'Bosch', 'TE Connectivity', 'Amphenol', 'JST', 'IPC-A-620']

export const AboutPage: React.FC = () => {
  const [vmsIdx, setVmsIdx] = useState(0)
  const [activeLeader, setActiveLeader] = useState<(typeof LEADERSHIP_TEAM)[number] | null>(null)
  const [activeFaqCat, setActiveFaqCat] = useState(0)
  const [openFaq, setOpenFaq] = useState<string | null>(null)

  const currentVms = ABOUT_VMS[vmsIdx]
  const currentFaqGroup = ABOUT_FAQ_CATEGORIES[activeFaqCat]

  return (
    <div className="bg-[#FFFFFF] text-[#111111]">
      {/* Hero */}
      <section data-header-theme="dark" className="bg-[#111111] px-6 pb-20 pt-36 text-white lg:px-10 lg:pt-44">
        <div className="mx-auto max-w-[1728px]">
          <p className="uc-mono-label mb-4 text-xs text-[#FF5500]">
            Your trusted partner for
          </p>
          <h1 className="uc-h1 max-w-[1100px]">
            Wire Harnesses &amp; Cable Assemblies
          </h1>
          <p className="mt-6 max-w-[680px] text-lg leading-relaxed text-white/75">
            At SKS Wirecraft India Private Limited, we design and manufacture precision wire harnesses, molded assemblies, and PDUs — founded by engineers with hands-on experience at global leaders like Molex and Bosch.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section data-header-theme="light" className="px-6 py-24 lg:px-10">
        <div className="mx-auto grid max-w-[1728px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="uc-mono-label mb-3 text-[11px] text-[#FF5500]">Our Story</p>
            <h2 className="uc-h2">
              Powering your projects with precision &amp; ownership.
            </h2>
            <p className="mt-6 text-lg font-medium text-[#111111]">
              From custom job works to complete turnkey projects.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#111111]/72">
              Operating from Seetharamapalya, Mahadevapura in Bengaluru, our 35+ member skilled workforce of trained technicians and harness engineers combines faster production, consistent quality, and on-time delivery for OEMs across India and global export lanes.
            </p>
          </div>
          <div className="lg:col-span-6">
            <img
              src={assetUrl('images/hero-harness.jpg')}
              alt="SKS Wirecraft Bengaluru manufacturing"
              className="aspect-[16/10] w-full rounded-sm object-cover"
            />
          </div>
        </div>
      </section>

      {/* Approach */}
      <section data-header-theme="light" className="border-y border-[#111111]/10 bg-[#F4F4F4] px-6 py-20 lg:px-10">
        <div className="mx-auto max-w-[1728px]">
          <p className="uc-mono-label mb-3 text-[11px] text-[#FF5500]">Our Approach</p>
          <h2 className="uc-h2 max-w-[820px]">
            Built around precision, repeatability &amp; on-time delivery
          </h2>
          <p className="mt-4 max-w-[680px] text-base leading-relaxed text-[#111111]/72">
            Every drawing, crimp parameter, applicator overhaul, and electrical continuity report is documented in-house — giving your engineering and procurement teams complete confidence from prototype to scale.
          </p>

          <div className="mt-12">
            <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#111111]/50">
              Engineering ecosystem &amp; standards:
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {ECOSYSTEM_BADGES.map((name) => (
                <div key={name} className="flex items-center justify-center rounded-sm border border-[#111111]/10 bg-white p-5 font-heading text-base font-bold uppercase tracking-wide text-[#111111]">
                  {name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Difference (4 pairs) */}
      <section data-header-theme="dark" className="bg-[#111111] px-6 py-24 text-white lg:px-10">
        <div className="mx-auto max-w-[1728px] divide-y divide-white/12">
          {ABOUT_DIFFERENCE.map((row) => (
            <div key={row.highlight} className="flex flex-col gap-2 py-8 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="font-mono text-sm uppercase tracking-[0.08em] text-white/55">
                {row.label}
              </span>
              <span className="uc-h1 text-[#FF5500]">{row.highlight}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Vision / Mission / Strategy Switcher */}
      <section data-header-theme="light" className="px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-[1728px]">
          <div className="flex flex-wrap gap-3 border-b border-[#111111]/12 pb-6">
            {ABOUT_VMS.map((v, i) => (
              <button
                key={v.key}
                type="button"
                onClick={() => setVmsIdx(i)}
                className={`rounded-full px-6 py-2.5 font-mono text-xs uppercase tracking-[0.08em] transition-colors ${
                  vmsIdx === i
                    ? 'bg-[#111111] text-white'
                    : 'border border-[#111111]/20 text-[#111111] hover:border-[#FF5500]'
                }`}
              >
                {v.key}
              </button>
            ))}
          </div>
          <div className="mt-10 max-w-[820px]">
            <h2 className="uc-h2">{currentVms.title}</h2>
            <p className="mt-5 text-lg leading-relaxed text-[#111111]/72">
              {currentVms.desc}
            </p>
          </div>
        </div>
      </section>

      {/* 5 Core Values */}
      <section data-header-theme="light" className="border-t border-[#111111]/10 bg-[#F4F4F4] px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-[1728px]">
          <p className="uc-mono-label mb-3 text-[11px] text-[#FF5500]">What we stand for</p>
          <h2 className="uc-h2">Core Values</h2>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {ABOUT_VALUES.map((val, i) => (
              <div key={val.title} className="rounded-sm border border-[#111111]/12 bg-white p-6">
                <span className="font-mono text-xs text-[#FF5500]">0{i + 1}</span>
                <h3 className="uc-h4 mt-6">{val.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#111111]/70">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section data-header-theme="light" className="px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-[1728px]">
          <p className="uc-mono-label mb-3 text-[11px] text-[#FF5500]">Leadership</p>
          <h2 className="uc-h2">The people behind the promise</h2>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_TEAM.map((person) => (
              <button
                key={person.name}
                type="button"
                onClick={() => setActiveLeader(person)}
                className="group rounded-sm border border-[#111111]/12 bg-[#F8F8F8] p-7 text-left transition-colors hover:bg-[#111111] hover:text-white"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#FF5500]">
                  {person.location}
                </p>
                <h3 className="uc-h4 mt-8">{person.name}</h3>
                <p className="mt-2 text-sm text-[#111111]/68 group-hover:text-white/75">
                  {person.role}
                </p>
                <span className="mt-6 inline-block font-mono text-[10px] uppercase underline">
                  Read bio →
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 9-Category FAQ */}
      <section data-header-theme="light" className="border-t border-[#111111]/10 bg-[#FFFFFF] px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-[1728px]">
          <h2 className="uc-h2 mb-10">Detailed F.A.Q</h2>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="flex flex-wrap gap-2 lg:col-span-4 lg:flex-col">
              {ABOUT_FAQ_CATEGORIES.map((cat, idx) => (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() => {
                    setActiveFaqCat(idx)
                    setOpenFaq(null)
                  }}
                  className={`rounded-sm border px-4 py-3 text-left font-mono text-xs uppercase transition-colors ${
                    activeFaqCat === idx
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#111111]/12 hover:border-[#FF5500]'
                  }`}
                >
                  {cat.category}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#111111]/12 border-y border-[#111111]/12 lg:col-span-8">
              {currentFaqGroup.items.map((item) => {
                const isOpen = openFaq === item.q
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : item.q)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left"
                    >
                      <span className="font-heading text-lg font-bold uppercase">{item.q}</span>
                      {isOpen ? <Minus className="h-4 w-4 shrink-0" /> : <Plus className="h-4 w-4 shrink-0" />}
                    </button>
                    {isOpen && (
                      <p className="pb-5 text-sm leading-relaxed text-[#111111]/72 sm:text-base">
                        {item.a}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Leader Bio Modal */}
      {activeLeader && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-6 backdrop-blur-xs"
          onClick={() => setActiveLeader(null)}
        >
          <div
            className="w-full max-w-[540px] rounded-sm bg-white p-8 text-[#111111] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#FF5500]">{activeLeader.location}</p>
                <h3 className="uc-h2 mt-1">{activeLeader.name}</h3>
                <p className="mt-1 text-sm font-medium text-[#111111]/65">{activeLeader.role}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLeader(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#111111]/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-6 text-base leading-relaxed text-[#111111]/80">{activeLeader.bio}</p>
          </div>
        </div>
      )}

      <CtaBanner />
    </div>
  )
}
