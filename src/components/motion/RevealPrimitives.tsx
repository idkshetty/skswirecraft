import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ========================================================================= */
/* 1. Brand-Edge Gradient Wipe Heading (.brand-wipe-text)                    */
/* ========================================================================= */
interface BrandWipeHeadingProps {
  children: React.ReactNode
  as?: 'h1' | 'h2' | 'h3'
  dark?: boolean
  className?: string
  immediate?: boolean
  delay?: number
}

export const BrandWipeHeading: React.FC<BrandWipeHeadingProps> = ({
  children,
  as = 'h2',
  dark = false,
  className = '',
  immediate = false,
  delay = 0,
}) => {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const ctx = gsap.context(() => {
      el.classList.remove('brand-wipe-settled')
      const tweenVars: gsap.TweenVars = {
        '--wipe': '100%',
        duration: 1.05,
        delay,
        ease: 'power2.inOut',
        onComplete: () => {
          el.classList.add('brand-wipe-settled')
        },
      }

      if (immediate) {
        gsap.fromTo(el, { '--wipe': '0%' }, tweenVars)
      } else {
        gsap.fromTo(el, { '--wipe': '0%' }, {
          ...tweenVars,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        })
      }
    }, ref)

    return () => ctx.revert()
  }, [immediate, delay])

  const Tag = as
  return (
    <Tag
      ref={ref}
      className={`${dark ? 'brand-wipe-text-dark' : 'brand-wipe-text'} ${className}`}
    >
      {children}
    </Tag>
  )
}

/* ========================================================================= */
/* 2. KPI Count-Up Numeral + Animated Hairline Draw                          */
/* ========================================================================= */
interface CountUpKpiProps {
  value: string // e.g., "35+", "100%", "06"
  label: string
  detail: string
}

export const CountUpKpi: React.FC<CountUpKpiProps> = ({ value, label, detail }) => {
  const rowRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const numRef = useRef({ val: 0 })

  const match = value.match(/^(\d+)(.*)$/)
  const targetNum = match ? parseInt(match[1], 10) : 0
  const suffix = match ? match[2] : ''
  const isZeroPadded = value.startsWith('0') && targetNum < 10

  const [display, setDisplay] = useState(
    isZeroPadded ? `00${suffix}` : `0${suffix}`,
  )

  useEffect(() => {
    const el = rowRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      gsap.from(el, {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      })

      gsap.fromTo(
        lineRef.current,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 1.0,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        },
      )

      gsap.to(numRef.current, {
        val: targetNum,
        duration: 1.25,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
        onUpdate: () => {
          const rounded = Math.round(numRef.current.val)
          const formatted = isZeroPadded
            ? String(rounded).padStart(2, '0')
            : String(rounded)
          setDisplay(`${formatted}${suffix}`)
        },
      })
    }, rowRef)

    return () => ctx.revert()
  }, [targetNum, suffix, isZeroPadded])

  return (
    <div ref={rowRef} className="relative grid gap-4 py-10 sm:grid-cols-12 sm:items-end">
      <div
        ref={lineRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-[#111111]/15"
      />
      <div className="sm:col-span-7">
        <span className="block font-display text-[84px] font-bold leading-[0.9] tabular-nums tracking-tight text-[#111111] sm:text-[116px] lg:text-[132px]">
          {display}
        </span>
      </div>
      <div className="sm:col-span-5 sm:pb-2">
        <p className="font-display text-[17px] font-semibold uppercase tracking-tight text-[#111111]">
          {label}
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-[#111111]/60">{detail}</p>
      </div>
    </div>
  )
}

/* ========================================================================= */
/* 3. Clip-Path Reveal Image (wt signature)                                  */
/* ========================================================================= */
interface RevealImageProps {
  src: string
  alt: string
  className?: string
  imgClassName?: string
  loading?: 'lazy' | 'eager'
}

export const RevealImage: React.FC<RevealImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = 'object-cover',
  loading = 'lazy',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const img = imgRef.current
    if (!wrap || !img) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrap,
        { clipPath: 'inset(14% 0% 14% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.15,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 88%',
            once: true,
          },
        },
      )
      gsap.fromTo(
        img,
        { scale: 1.24 },
        {
          scale: 1,
          duration: 1.45,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 88%',
            once: true,
          },
        },
      )
    }, wrapRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={wrapRef} className={`overflow-hidden ${className}`}>
      <img ref={imgRef} src={src} alt={alt} loading={loading} className={`h-full w-full ${imgClassName}`} />
    </div>
  )
}
