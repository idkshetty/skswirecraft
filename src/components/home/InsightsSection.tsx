import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { INSIGHTS } from '../../data/unitedCarriersContent'

export const InsightsSection: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)
  const [hovering, setHovering] = useState(false)
  const targetYRef = useRef(120)
  const currentYRef = useRef(120)

  // Smooth vertical lerp (0.25) following cursor across the 6 article rows
  useEffect(() => {
    let rafId = 0
    const tick = () => {
      rafId = requestAnimationFrame(tick)
      currentYRef.current += (targetYRef.current - currentYRef.current) * 0.25
      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(0, ${currentYRef.current}px, 0) translateY(-50%)`
      }
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const onMouseMove = (e: React.MouseEvent) => {
    if (!wrapRef.current) return
    const rect = wrapRef.current.getBoundingClientRect()
    targetYRef.current = Math.max(90, Math.min(rect.height - 90, e.clientY - rect.top))
  }

  return (
    <section
      data-header-theme="dark"
      className="relative bg-[#111111] py-24 text-white lg:py-32"
    >
      <div className="mx-auto max-w-[1728px] px-6 lg:px-10">
        <div className="flex flex-col gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[700px]">
            <h2 className="uc-h2 text-white">
              What&apos;s moving
              <br />
              in your industry
            </h2>
            <p className="mt-4 max-w-[520px] text-base leading-relaxed text-white/68">
              Stay ahead of the shifts shaping trade across APAC — from regulatory changes to new shipping routes and supply chain trends.
            </p>
          </div>
          <Link to="/insights" className="uc-btn uc-btn-white w-fit">
            <span className="uc-roll-text">
              <span>View all</span>
              <span>View all</span>
            </span>
          </Link>
        </div>

        {/* Rows + Desktop Cursor-Following Thumbnail Preview */}
        <div
          ref={wrapRef}
          onMouseMove={onMouseMove}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          className="relative mt-2 grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          <ul className="divide-y divide-white/12 lg:col-span-8">
            {INSIGHTS.map((art, idx) => (
              <li key={art.slug} onMouseEnter={() => setActiveIdx(idx)}>
                <Link
                  to={`/insights/${art.slug}`}
                  className={`group flex flex-col gap-3 py-7 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                    activeIdx === idx ? 'text-white' : 'text-white/75'
                  }`}
                >
                  <div className="max-w-[660px]">
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/50">
                      <span className="text-[#FF5500]">{art.category}</span> | {art.date}
                    </p>
                    <h3 className="mt-2 font-heading text-xl font-bold uppercase leading-snug transition-colors group-hover:text-[#FF5500] sm:text-2xl">
                      {art.title}
                    </h3>
                  </div>

                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 transition-all group-hover:border-[#FF5500] group-hover:bg-[#FF5500] group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {/* Floating Desktop Preview Image */}
          <div className="relative hidden lg:block lg:col-span-4">
            <div
              ref={previewRef}
              className={`pointer-events-none absolute left-4 top-0 w-[calc(100%-1rem)] overflow-hidden rounded-sm border border-white/12 bg-[#1A1A1A] shadow-2xl transition-opacity duration-300 ${
                hovering ? 'opacity-100' : 'opacity-85'
              }`}
            >
              <div className="relative aspect-[16/10] w-full">
                {INSIGHTS.map((art, idx) => (
                  <img
                    key={art.slug}
                    src={art.thumbUrl}
                    alt={art.title}
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                      idx === activeIdx ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
