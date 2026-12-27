import React, { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ArrowUpRight } from 'lucide-react'
import { UC_IMAGES } from '../data/unitedCarriersAssets'
import { FOOTER_INDUSTRIES, FOOTER_SERVICES } from '../data/unitedCarriersContent'
import { ParticleWordmark } from './ParticleWordmark'

const COMPANY_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Insights', to: '/insights' },
  { label: 'Industries', to: '/industries' },
  { label: 'About us', to: '/about' },
  { label: 'Merchandise', to: '/merchandises' },
  { label: 'Services', to: '/services' },
  { label: 'Careers', to: '/careers' },
  { label: 'Community', to: '/community' },
  { label: 'Contact us', to: '/contact' },
]

const LEGAL_LINKS = [
  { label: 'QHSE', to: '/qhse' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms-conditions' },
  { label: 'Payment Policy', to: '/payment-policy' },
  { label: 'Delivery Policy', to: '/delivery-shipping-policy' },
  { label: 'Refund & Returns Policy', to: '/refund-returns-policy' },
]

export const Footer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'industries' | 'services'>('industries')
  const pillRef = useRef<HTMLDivElement>(null)

  const switchTab = (tab: 'industries' | 'services') => {
    if (tab === activeTab) return
    setActiveTab(tab)
    if (pillRef.current) {
      gsap
        .timeline()
        .to(pillRef.current, {
          xPercent: tab === 'industries' ? 0 : 100,
          scaleX: 0.94,
          scaleY: 0.84,
          duration: 0.24,
          ease: 'power2.inOut',
        })
        .to(pillRef.current, {
          scaleX: 1,
          scaleY: 1,
          duration: 0.22,
          ease: 'back.out(2)',
        })
    }
  }

  const marqueeItems = activeTab === 'industries' ? FOOTER_INDUSTRIES : FOOTER_SERVICES
  const marqueeLink = activeTab === 'industries' ? '/industries' : '/services'

  return (
    <footer
      data-header-theme="light"
      className="relative bg-[#FFFFFF] text-[#111111] border-t border-[#111111]/10"
    >
      {/* Top Grid */}
      <div className="mx-auto grid max-w-[1728px] grid-cols-1 divide-y divide-[#111111]/10 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Tagline + Thumbnail */}
        <div className="flex flex-col justify-between gap-6 p-6 lg:col-span-5 lg:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-heading text-2xl font-bold uppercase leading-[1.05] lg:text-3xl">
                One operator.
                <br />
                Every leg of the journey.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 font-mono text-[11px] uppercase tracking-[0.06em]">
                <a
                  href="https://www.linkedin.com/company/united-carriers-apac/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#FF5500] transition-colors"
                >
                  LinkedIn
                </a>
                <span className="opacity-25">/</span>
                <a
                  href="https://www.instagram.com/unitedcarriersofficial"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#FF5500] transition-colors"
                >
                  Instagram
                </a>
                <span className="opacity-25">/</span>
                <a
                  href="https://www.facebook.com/UnitedCarriersOfficial"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#FF5500] transition-colors"
                >
                  Facebook
                </a>
              </div>
            </div>
            <img
              src={UC_IMAGES.footerThumb}
              alt="United Carriers freight operations"
              className="h-28 w-44 rounded-sm object-cover shrink-0"
              loading="lazy"
            />
          </div>

          <p className="max-w-[380px] text-xs text-[#111111]/55">
            Payments secured via PCI-DSS compliant gateway. Card details are not stored.
          </p>
        </div>

        {/* Company Links */}
        <div className="p-6 lg:col-span-4 lg:p-10">
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#111111]/45">
            Company
          </p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
            {COMPANY_LINKS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="group inline-block text-sm font-medium text-[#111111] hover:text-[#FF5500] transition-colors"
                >
                  <span className="uc-roll-text">
                    <span>{item.label}</span>
                    <span>{item.label}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* World Dot Map Mini Panel */}
        <div className="flex flex-col justify-between p-6 lg:col-span-3 lg:p-10">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[#111111]/45">
            APAC Network
          </p>
          <img
            src={UC_IMAGES.footerMap}
            alt="United Carriers global dot map"
            className="w-full h-auto opacity-80"
            loading="lazy"
          />
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.06em] text-[#111111]/55">
            ABN 67262534539
          </p>
        </div>
      </div>

      {/* Interactive Pill Switch + Continuous Marquee */}
      <div className="border-y border-[#111111]/10">
        <div className="mx-auto flex max-w-[1728px] flex-col gap-4 px-6 py-4 md:flex-row md:items-center lg:px-10">
          <div className="relative inline-grid w-fit shrink-0 grid-cols-2 rounded-full border border-[#111111]/15 bg-[#F4F4F4] p-1">
            <div
              ref={pillRef}
              className="pointer-events-none absolute left-1 top-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-full bg-[#111111]"
            />
            <button
              type="button"
              onClick={() => switchTab('industries')}
              className={`relative z-10 px-5 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors ${
                activeTab === 'industries' ? 'text-white' : 'text-[#111111]'
              }`}
            >
              Industries
            </button>
            <button
              type="button"
              onClick={() => switchTab('services')}
              className={`relative z-10 px-5 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors ${
                activeTab === 'services' ? 'text-white' : 'text-[#111111]'
              }`}
            >
              Services
            </button>
          </div>

          <div className="uc-marquee-wrap flex-1 overflow-hidden">
            <div className="uc-marquee-track items-center gap-8">
              {[...marqueeItems, ...marqueeItems].map((label, idx) => (
                <Link
                  key={`${activeTab}-${label}-${idx}`}
                  to={marqueeLink}
                  className="whitespace-nowrap font-heading text-sm font-bold uppercase tracking-[0.03em] text-[#111111]/80 hover:text-[#FF5500] transition-colors"
                >
                  {label}
                  <span className="ml-8 text-[#FF5500]/60">/</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Contact & Offices Row */}
      <div className="mx-auto grid max-w-[1728px] grid-cols-1 gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-5 lg:px-10">
        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#111111]/45">
            Head Office
          </p>
          <p className="text-sm text-[#111111]">
            2A International Square, Tullamarine VIC 3043, Australia.
          </p>
          <a
            href="https://maps.app.goo.gl/Wo3HTZ3bHKgvpLSf6"
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#FF5500] hover:underline"
          >
            Direction on Google <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#111111]/45">
            Operating across
          </p>
          <ul className="space-y-1 text-sm">
            {[
              { name: 'Australia', url: 'https://maps.app.goo.gl/Wo3HTZ3bHKgvpLSf6' },
              { name: 'New Zealand', url: 'https://maps.google.com/?q=84+Harris+Road,+East+Tamaki,+Auckland+2013' },
              { name: 'Hong Kong', url: 'https://maps.google.com/?q=2-4+Sheung+Hei+Street,+San+Po+Kong,+Hong+Kong' },
              { name: 'China', url: 'https://maps.google.com/?q=475+Bulong+Rd,+Bantian,+Longgang,+Shenzhen' },
            ].map((loc) => (
              <li key={loc.name}>
                <a
                  href={loc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#FF5500] transition-colors"
                >
                  {loc.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#111111]/45">
            Email
          </p>
          <a
            href="mailto:contact@unitedcarriers.com"
            className="text-sm font-medium hover:text-[#FF5500] transition-colors"
          >
            contact@unitedcarriers.com
          </a>
        </div>

        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#111111]/45">
            Hotline
          </p>
          <a
            href="tel:1300000082"
            className="font-heading text-xl font-bold uppercase hover:text-[#FF5500] transition-colors"
          >
            1300 000 082
          </a>
        </div>

        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#111111]/45">
            Office Hours
          </p>
          <p className="text-sm">Monday – Friday</p>
          <p className="text-sm text-[#111111]/65">8:30AM – 5PM</p>
        </div>
      </div>

      {/* Interactive Particle-Canvas Wordmark */}
      <div className="border-t border-[#111111]/10 px-4 lg:px-8">
        <ParticleWordmark />
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-[#111111]/10">
        <div className="mx-auto flex max-w-[1728px] flex-col gap-4 px-6 py-5 text-[11px] text-[#111111]/60 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
            <span>
              © 2026 United Carriers APAC Pty Ltd. Crafted by{' '}
              <a
                href="https://www.bear.plus/"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#FF5500]"
              >
                Bearplus
              </a>
            </span>
            <span className="hidden sm:inline opacity-30">|</span>
            <span>All prices in AUD, inclusive of GST. Powered by Stripe.</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.05em]">
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="hover:text-[#FF5500] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
