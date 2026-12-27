import React, { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Check } from 'lucide-react'
import { ALL_SERVICES } from '../data/unitedCarriersContent'
import { CtaBanner } from '../components/home/CtaBanner'

export const ServicesPage: React.FC = () => {
  const { hash } = useLocation()
  const coreServices = ALL_SERVICES.filter((s) => s.group === 'core')
  const integratedServices = ALL_SERVICES.filter((s) => s.group === 'integrated')

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
      }
    }
  }, [hash])

  return (
    <div className="bg-[#FFFFFF] text-[#111111]">
      {/* Hero */}
      <section data-header-theme="dark" className="bg-[#111111] px-6 pb-20 pt-36 text-white lg:px-10 lg:pt-44">
        <div className="mx-auto max-w-[1728px]">
          <p className="uc-mono-label mb-4 text-xs text-[#FF5500]">Our Services</p>
          <h1 className="uc-h1 max-w-[1000px]">Precision Wire Harness &amp; Power Manufacturing</h1>
          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-white/15 pt-8 md:grid-cols-2">
            <p className="text-lg text-white/80">
              Custom wire harnesses, insert &amp; overmolding, crimp applicator refurbishment, and Power Distribution Units.
            </p>
            <p className="text-lg text-white/60">
              Engineered in Bengaluru by Molex &amp; Bosch veteran engineers for job works and full turnkey OEM builds.
            </p>
          </div>
        </div>
      </section>

      {/* Process & Quality Section */}
      <section data-header-theme="light" className="border-b border-[#111111]/10 bg-[#F4F4F4] px-6 py-20 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-[1728px]">
          <div className="max-w-[780px]">
            <p className="uc-mono-label mb-3 text-[11px] text-[#FF5500]">Process &amp; Quality</p>
            <h2 className="uc-h2">Precision Tooling &amp; 100% Electrical Validation</h2>
            <p className="mt-4 text-base leading-relaxed text-[#111111]/72">
              Every assembly manufactured by SKS Wirecraft is backed by calibrated wire-processing equipment, pull-force verification, and structured engineering documentation from concept to shipment.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-sm border border-[#111111]/12 bg-white p-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#0016CB]">
                Production &amp; Tooling
              </p>
              <h3 className="uc-h4 mt-3">Automated Wire Processing &amp; Crimp-Force Monitoring</h3>
              <p className="mt-4 text-sm leading-relaxed text-[#111111]/75 sm:text-base">
                Calibrated cut-strip-crimp tooling, in-house crimping applicator refurbishment, micrometer crimp-height checks, and pull-force testing keep every terminal consistent across pilot and volume runs.
              </p>
            </div>
            <div className="rounded-sm border border-[#111111]/12 bg-white p-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#FF5500]">
                Engineering &amp; Test
              </p>
              <h3 className="uc-h4 mt-3">2D/3D Harness Engineering &amp; 100% Continuity Testing</h3>
              <p className="mt-4 text-sm leading-relaxed text-[#111111]/75 sm:text-base">
                Complete nail-board routing, pin-to-pin continuity, short/open checks, Hi-Pot insulation testing, and DFM-optimized BOM drawings eliminate line rejects and accelerate OEM ramp-up.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Sticky Sidebar + 12 Services */}
      <section data-header-theme="light" className="px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-[1728px]">
          <div className="mb-14">
            <p className="uc-mono-label mb-2 text-[11px] text-[#FF5500]">Our services</p>
            <h2 className="uc-h2">End-to-end harness &amp; power solutions for OEMs</h2>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Sticky Sidebar Index */}
            <aside className="hidden lg:col-span-3 lg:block">
              <div className="sticky top-28 space-y-8 border-r border-[#111111]/10 pr-6">
                <div>
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.08em] text-[#111111]/45">
                    Core Services ({String(coreServices.length).padStart(2, '0')})
                  </p>
                  <ul className="space-y-2 text-sm">
                    {coreServices.map((s) => (
                      <li key={s.id}>
                        <a href={`#${s.id}`} className="hover:text-[#FF5500] transition-colors">
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.08em] text-[#111111]/45">
                    Specialized Solutions ({String(integratedServices.length).padStart(2, '0')})
                  </p>
                  <ul className="space-y-2 text-sm">
                    {integratedServices.map((s) => (
                      <li key={s.id}>
                        <a href={`#${s.id}`} className="hover:text-[#FF5500] transition-colors">
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>

            {/* Detailed Blocks */}
            <div className="space-y-16 lg:col-span-9">
              {ALL_SERVICES.map((svc, idx) => (
                <article
                  key={svc.id}
                  id={svc.id}
                  className="scroll-mt-32 border-b border-[#111111]/12 pb-14 last:border-b-0"
                >
                  <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
                    <div className="max-w-[640px]">
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#FF5500]">
                        {String(idx + 1).padStart(2, '0')} / {svc.group === 'core' ? 'Core Service' : 'Integrated Solution'}
                      </p>
                      <h3 className="uc-h2 mt-2 text-[#111111]">{svc.title}</h3>
                      <p className="mt-3 font-heading text-lg font-bold uppercase text-[#111111]/70">
                        {svc.tagline}
                      </p>
                      <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#111111]/75 sm:text-base">
                        {svc.paragraphs.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                      <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {svc.highlights.map((h) => (
                          <li key={h} className="flex items-center gap-2 text-sm text-[#111111]/85">
                            <Check className="h-4 w-4 text-[#FF5500] shrink-0" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                      <Link to="/contact" className="uc-btn uc-btn-black mt-8">
                        Request a Quote
                      </Link>
                    </div>

                    {svc.imgUrl && (
                      <div className="w-full shrink-0 rounded-sm bg-[#F4F4F4] p-6 md:w-[240px]">
                        <img
                          src={svc.imgUrl}
                          alt={svc.title}
                          className="mx-auto h-36 w-auto object-contain"
                          loading="lazy"
                        />
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />
    </div>
  )
}
