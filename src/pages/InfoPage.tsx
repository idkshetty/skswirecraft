import React from 'react'
import { CtaBanner } from '../components/home/CtaBanner'

interface InfoPageProps {
  title: string
  eyebrow: string
  summary: string
  paragraphs: string[]
}

export const InfoPage: React.FC<InfoPageProps> = ({ title, eyebrow, summary, paragraphs }) => {
  return (
    <div className="bg-[#FFFFFF] text-[#111111]">
      <section data-header-theme="dark" className="bg-[#111111] px-6 pb-20 pt-36 text-white lg:px-10 lg:pt-44">
        <div className="mx-auto max-w-[1280px]">
          <p className="uc-mono-label mb-4 text-xs text-[#FF5500]">{eyebrow}</p>
          <h1 className="uc-h1">{title}</h1>
          <p className="mt-6 max-w-[680px] text-lg leading-relaxed text-white/75">{summary}</p>
        </div>
      </section>

      <section data-header-theme="light" className="mx-auto max-w-[1280px] px-6 py-24 lg:px-10">
        <div className="max-w-[780px] space-y-6 text-base leading-relaxed text-[#111111]/78 sm:text-lg">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </section>

      <CtaBanner />
    </div>
  )
}
