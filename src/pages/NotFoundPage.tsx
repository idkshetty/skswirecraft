import React from 'react'
import { Link } from 'react-router-dom'

export const NotFoundPage: React.FC = () => {
  return (
    <section
      data-header-theme="dark"
      className="flex min-h-[82vh] flex-col items-center justify-center bg-[#111111] px-6 text-center text-white"
    >
      <p className="uc-mono-label text-xs text-[#FF5500]">Error 404</p>
      <h1 className="uc-h0 mt-4 text-white">Off Course</h1>
      <p className="mt-4 max-w-[460px] text-base text-white/68">
        The page you&apos;re looking for could not be located. Return to SKS Wirecraft Bengaluru HQ to explore our wire harness &amp; PDU solutions.
      </p>
      <Link to="/" className="uc-btn uc-btn-white mt-8">
        Back to Home
      </Link>
    </section>
  )
}
