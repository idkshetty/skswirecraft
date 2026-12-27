import React from 'react'
import { Link } from 'react-router-dom'

const RING_DELAYS = ['0s', '-2.5s', '-5s', '-7.5s', '-10s', '-12.5s']

export const CtaBanner: React.FC = () => {
  return (
    <section
      data-header-theme="dark"
      className="relative flex min-h-[540px] w-full items-center justify-center overflow-hidden bg-[#111111] px-6 py-24 text-center text-white"
    >
      {/* 6 Staggered Concentric Radar Rings */}
      {RING_DELAYS.map((delay, i) => (
        <div
          key={i}
          className="uc-cta-ring"
          style={{ animationDelay: delay }}
          aria-hidden="true"
        />
      ))}

      <div className="relative z-10 mx-auto max-w-[760px]">
        <h2 className="uc-h1 text-white">Ready to power your next project?</h2>
        <p className="mx-auto mt-5 max-w-[540px] text-base leading-relaxed text-white/75 sm:text-lg">
          Talk directly with our Bengaluru engineering team. From custom job works to full turnkey harness &amp; PDU builds, we deliver with precision.
        </p>
        <div className="mt-9">
          <Link to="/contact" className="uc-btn uc-btn-white !px-8 !py-4">
            Work with us
          </Link>
        </div>
      </div>
    </section>
  )
}
