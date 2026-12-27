import React, { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { INSIGHTS } from '../data/unitedCarriersContent'
import { CtaBanner } from '../components/home/CtaBanner'

const FILTERS = ['All', 'Wire Harness', 'Molding', 'Tooling', 'Case Studies', 'PDU & Power']

export const InsightsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>()
  const [filter, setFilter] = useState('All')

  const activeArticle = useMemo(() => INSIGHTS.find((a) => a.slug === slug), [slug])

  if (slug && activeArticle) {
    return (
      <div className="bg-[#FFFFFF] text-[#111111]">
        <section data-header-theme="dark" className="bg-[#111111] px-6 pb-16 pt-36 text-white lg:px-10 lg:pt-44">
          <div className="mx-auto max-w-[1000px]">
            <Link
              to="/insights"
              className="mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.06em] text-white/60 hover:text-[#FF5500]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Insights
            </Link>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#FF5500]">
              {activeArticle.category} | {activeArticle.date} | {activeArticle.readTime}
            </p>
            <h1 className="uc-h2 mt-4 text-white">{activeArticle.title}</h1>
          </div>
        </section>

        <article data-header-theme="light" className="mx-auto max-w-[1000px] px-6 py-16 lg:px-10">
          <img
            src={activeArticle.thumbUrl}
            alt={activeArticle.title}
            className="mb-12 aspect-[16/9] w-full rounded-sm object-cover"
          />
          <p className="text-xl font-medium leading-relaxed text-[#111111]">
            {activeArticle.excerpt}
          </p>
          <div className="mt-8 space-y-6 text-base leading-relaxed text-[#111111]/78 sm:text-lg">
            {activeArticle.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div className="mt-16 border-t border-[#111111]/12 pt-8">
            <p className="uc-mono-label mb-6 text-[11px] text-[#FF5500]">More Insights</p>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {INSIGHTS.filter((a) => a.slug !== activeArticle.slug)
                .slice(0, 2)
                .map((art) => (
                  <Link
                    key={art.slug}
                    to={`/insights/${art.slug}`}
                    className="group rounded-sm border border-[#111111]/12 p-5 transition-colors hover:border-[#FF5500]"
                  >
                    <p className="font-mono text-[10px] uppercase text-[#FF5500]">{art.category}</p>
                    <h3 className="mt-2 font-heading text-lg font-bold uppercase group-hover:text-[#FF5500]">
                      {art.title}
                    </h3>
                  </Link>
                ))}
            </div>
          </div>
        </article>

        <CtaBanner />
      </div>
    )
  }

  const filtered = filter === 'All' ? INSIGHTS : INSIGHTS.filter((a) => a.category === filter)
  const featured = INSIGHTS[1]

  return (
    <div className="bg-[#FFFFFF] text-[#111111]">
      <section data-header-theme="dark" className="bg-[#111111] px-6 pb-20 pt-36 text-white lg:px-10 lg:pt-44">
        <div className="mx-auto max-w-[1728px]">
          <p className="uc-mono-label mb-4 text-xs text-[#FF5500]">Engineering Notes &amp; Case Studies</p>
          <h1 className="uc-h1">Insights</h1>
          <p className="mt-5 max-w-[600px] text-lg text-white/72">
            Technical guides, applicator maintenance playbooks, and OEM build case studies from the SKS Wirecraft Bengaluru engineering team.
          </p>
        </div>
      </section>

      <section data-header-theme="light" className="mx-auto max-w-[1728px] px-6 py-20 lg:px-10">
        {/* Featured Hero Card */}
        <Link
          to={`/insights/${featured.slug}`}
          className="group grid grid-cols-1 overflow-hidden rounded-sm border border-[#111111]/12 bg-[#F4F4F4] lg:grid-cols-12"
        >
          <div className="overflow-hidden lg:col-span-7">
            <img
              src={featured.thumbUrl}
              alt={featured.title}
              className="h-full min-h-[280px] w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col justify-between p-8 lg:col-span-5 lg:p-10">
            <div>
              <p className="font-mono text-[11px] uppercase text-[#FF5500]">
                Featured • {featured.category} • {featured.date}
              </p>
              <h2 className="uc-h2 mt-4 group-hover:text-[#FF5500] transition-colors">
                {featured.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#111111]/72 sm:text-base">
                {featured.excerpt}
              </p>
            </div>
            <span className="mt-8 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.06em]">
              Read article <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </Link>

        {/* Category Filter Tabs */}
        <div className="mt-14 flex flex-wrap gap-2.5 border-b border-[#111111]/12 pb-6">
          {FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`uc-chip ${filter === cat ? 'uc-chip-active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((art) => (
            <Link
              key={art.slug}
              to={`/insights/${art.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-sm border border-[#111111]/12 bg-white transition-colors hover:border-[#FF5500]"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-[#F4F4F4]">
                  <img
                    src={art.thumbUrl}
                    alt={art.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#FF5500]">
                    {art.category} <span className="text-[#111111]/40">| {art.date}</span>
                  </p>
                  <h3 className="mt-3 font-heading text-xl font-bold uppercase leading-snug group-hover:text-[#FF5500] transition-colors">
                    {art.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#111111]/68">
                    {art.excerpt}
                  </p>
                </div>
              </div>
              <div className="border-t border-[#111111]/10 px-6 py-3.5 font-mono text-[10px] uppercase text-[#111111]/60">
                {art.readTime} →
              </div>
            </Link>
          ))}
        </div>
      </section>

      <CtaBanner />
    </div>
  )
}
