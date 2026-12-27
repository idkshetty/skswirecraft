import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DESKTOP_CRANE_FRAMES, DESKTOP_TRUCK_ROT_FRAMES } from '../../data/frameSequences'
import { UC_IMAGES } from '../../data/unitedCarriersAssets'
import { HOME_MILESTONES, HOME_SERVICES } from '../../data/unitedCarriersContent'
import { FrameSequenceCanvas } from '../../utils/FrameSequenceCanvas'

gsap.registerPlugin(ScrollTrigger)

/**
 * Centerpiece 3-Act Scroll-Scrubbed Freight Journey matching Home.Service verbatim:
 * - Act 1: Reach stacker crane drives in -> swaps to 226-frame AVIF lift/rotate/place sequence
 * - Act 2: Dark asphalt #111111 highway, live Lenis scroll-velocity speedometer (00 km/h),
 *          layered semi-truck with spinning wheels & 6 horizontal service cards
 * - Act 3: 45-frame truck-rotation sequence -> top-down articulated truck executes 90° turn
 *          onto vertical dashed highway revealing 3 reliability milestone cards.
 */
export const ServicesJourneySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const act1Ref = useRef<HTMLDivElement>(null)
  const craneCanvasRef = useRef<HTMLCanvasElement>(null)
  const act2Ref = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const speedValRef = useRef<HTMLSpanElement>(null)
  const truckRotCanvasRef = useRef<HTMLCanvasElement>(null)
  const act3Ref = useRef<HTMLDivElement>(null)
  const [speedActive, setSpeedActive] = useState(false)

  useEffect(() => {
    const mm = gsap.matchMedia()
    let craneSeq: FrameSequenceCanvas | null = null
    let truckSeq: FrameSequenceCanvas | null = null
    let speedTicker: ((time: number, deltaTime: number) => void) | null = null

    mm.add('(min-width: 768px)', () => {
      const act1 = act1Ref.current
      const act2 = act2Ref.current
      const act3 = act3Ref.current
      const track = trackRef.current
      if (!act1 || !act2 || !act3 || !track) return

      // Init windowed AVIF canvas sequences
      if (craneCanvasRef.current) {
        craneSeq = new FrameSequenceCanvas({
          canvas: craneCanvasRef.current,
          frames: DESKTOP_CRANE_FRAMES,
          fit: 'cover',
          clear: true,
          concurrency: 6,
          windowRadius: 30,
        })
      }
      if (truckRotCanvasRef.current) {
        truckSeq = new FrameSequenceCanvas({
          canvas: truckRotCanvasRef.current,
          frames: DESKTOP_TRUCK_ROT_FRAMES,
          fit: 'contain',
          clear: true,
          concurrency: 6,
          windowRadius: 18,
        })
      }

      const onResize = () => {
        craneSeq?.resize()
        truckSeq?.resize()
      }
      window.addEventListener('resize', onResize)

      // ACT 1: Crane drives in & swaps to 226-frame AVIF sequence
      const staticCrane = act1.querySelector('.uc-crane-static')
      const craneCanvasWrap = act1.querySelector('.uc-crane-canvas-wrap')
      const containersStack = act1.querySelector('.uc-containers-stack')
      const act1Truck = act1.querySelector('.uc-act1-truck')

      gsap.set(craneCanvasWrap, { autoAlpha: 0 })
      gsap.set(act1Truck, { autoAlpha: 0, xPercent: 80 })

      const tlAct1 = gsap.timeline({
        scrollTrigger: {
          trigger: act1,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            // Scrub 226 frames across progress 0.16 -> 0.92
            const fp = Math.max(0, Math.min(1, (self.progress - 0.16) / 0.76))
            craneSeq?.setProgress(fp)
          },
        },
      })

      tlAct1
        .fromTo(staticCrane, { xPercent: -48 }, { xPercent: 0, duration: 0.16, ease: 'none' }, 0)
        .to(staticCrane, { autoAlpha: 0, duration: 0.01 }, 0.16)
        .to(craneCanvasWrap, { autoAlpha: 1, duration: 0.01 }, 0.16)
        .to(
          containersStack,
          { xPercent: 18, scale: 0.88, filter: 'blur(2px)', duration: 0.5, ease: 'none' },
          0.3,
        )
        .to(act1Truck, { autoAlpha: 1, xPercent: 0, duration: 0.34, ease: 'none' }, 0.56)
        .to(act1.querySelectorAll('.uc-act1-wheel'), { rotation: 1080, ease: 'none', duration: 0.34 }, 0.56)

      // ACT 2: Horizontal Truck Drive + 6 Service Cards + Live Speedometer
      const getMaxScroll = () => Math.max(0, track.scrollWidth - window.innerWidth + 140)
      const sideTruck = act2.querySelector('.uc-side-truck-layer')
      const truckRotWrap = act2.querySelector('.uc-truck-rot-wrap')
      const roadBig = act2.querySelector('.uc-road-big')

      gsap.set(truckRotWrap, { autoAlpha: 0 })

      let activeForSpeed = false
      const tlAct2 = gsap.timeline({
        scrollTrigger: {
          trigger: act2,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onEnter: () => {
            activeForSpeed = true
            setSpeedActive(true)
          },
          onEnterBack: () => {
            activeForSpeed = true
            setSpeedActive(true)
          },
          onLeave: () => {
            activeForSpeed = false
            setSpeedActive(false)
          },
          onLeaveBack: () => {
            activeForSpeed = false
            setSpeedActive(false)
          },
          onUpdate: (self) => {
            // Scrub 45 truck-rotation frames during final 0.72 -> 0.98
            const rp = Math.max(0, Math.min(1, (self.progress - 0.72) / 0.26))
            truckSeq?.setProgress(rp)
          },
        },
      })

      tlAct2
        .to(track, { x: () => -getMaxScroll(), duration: 0.68, ease: 'none' }, 0)
        .to(act2.querySelectorAll('.uc-act2-wheel'), { rotation: 3600, duration: 0.72, ease: 'none' }, 0)
        .fromTo(sideTruck, { xPercent: -8 }, { xPercent: 10, duration: 0.68, ease: 'none' }, 0)
        // Transition to bird's-eye view
        .to(
          act2.querySelector('.uc-cards-stage'),
          { autoAlpha: 0, rotationX: -45, y: -40, filter: 'blur(3px)', duration: 0.16, ease: 'none' },
          0.66,
        )
        .to(sideTruck, { autoAlpha: 0, duration: 0.02 }, 0.72)
        .to(truckRotWrap, { autoAlpha: 1, duration: 0.02 }, 0.72)
        .fromTo(roadBig, { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.22, ease: 'none' }, 0.72)

      // Live scroll-velocity speedometer matching Home.Service.initSpeedometer
      let displayed = 0
      let target = 0
      let prevScroll = window.__ucLenis?.scroll ?? window.scrollY
      speedTicker = (_t: number, dtMs: number) => {
        const curScroll = window.__ucLenis?.scroll ?? window.scrollY
        const dtSec = Math.max(0.008, dtMs / 1000)
        if (activeForSpeed) {
          const vel = Math.abs(curScroll - prevScroll) / dtSec
          const jitter = vel > 500 ? Math.random() * 2 - 1 : 0
          target = Math.min(95, vel / 25 + jitter)
        } else {
          target = 0
        }
        const lerp = target > displayed ? 0.1 : target === 0 ? 0.15 : 0.06
        displayed += (target - displayed) * lerp
        if (displayed < 0.5 && target === 0) displayed = 0
        if (speedValRef.current) {
          speedValRef.current.textContent = String(Math.round(displayed)).padStart(2, '0')
        }
        prevScroll = curScroll
      }
      gsap.ticker.add(speedTicker)

      // ACT 3: 90° Articulated Turn onto Vertical Highway + 3 Milestones
      const topTruckGroup = act3.querySelector('.uc-top-truck-turn')
      const topCab = act3.querySelector('.uc-top-cab')
      const topTrailer = act3.querySelector('.uc-top-trailer')

      const tlAct3 = gsap.timeline({
        scrollTrigger: {
          trigger: act3,
          start: 'top 70%',
          end: 'bottom bottom',
          scrub: true,
        },
      })

      tlAct3
        .fromTo(topTruckGroup, { rotation: 0, xPercent: -25 }, { rotation: 90, xPercent: 0, duration: 0.45, ease: 'power1.inOut' }, 0)
        .to(topCab, { rotation: 12, duration: 0.18, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 0)
        .to(topTrailer, { rotation: -12, duration: 0.18, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 0.06)
        .to(topTruckGroup, { y: 420, duration: 0.55, ease: 'none' }, 0.45)

      gsap.from(act3.querySelectorAll('.uc-milestone-card'), {
        y: 42,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: { trigger: act3.querySelector('.uc-milestones-grid'), start: 'top 80%', once: true },
      })

      return () => {
        window.removeEventListener('resize', onResize)
        if (speedTicker) gsap.ticker.remove(speedTicker)
        craneSeq?.destroy()
        truckSeq?.destroy()
      }
    })

    return () => {
      mm.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} className="relative w-full">
      {/* ═══════════════════ DESKTOP 3-ACT EXPERIENCE ═══════════════════ */}
      <div className="hidden md:block">
        {/* ACT 1: Reach Stacker Crane & 226-Frame AVIF Sequence */}
        <div
          ref={act1Ref}
          data-header-theme="light"
          className="relative h-[340vh] w-full bg-[#FFFFFF]"
        >
          <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-[#FFFFFF]">
            <div className="absolute left-10 top-28 z-20 max-w-[360px]">
              <p className="uc-mono-label mb-2 text-[11px] text-[#FF5500]">
                01 / Terminal Handling
              </p>
              <h2 className="uc-h4 text-[#111111]">
                Precision from port to tarmac.
              </h2>
            </div>

            {/* Layered Container Stack */}
            <div className="uc-containers-stack pointer-events-none absolute right-[8%] bottom-[16%] z-10 flex items-end gap-2">
              <img
                src={UC_IMAGES.containerWhite}
                alt="White shipping container"
                className="h-[130px] w-auto object-contain lg:h-[180px]"
              />
              <img
                src={UC_IMAGES.containerBlue}
                alt="Blue shipping container"
                className="h-[145px] w-auto object-contain lg:h-[200px]"
              />
              <img
                src={UC_IMAGES.containerOrange}
                alt="Orange shipping container"
                className="h-[130px] w-auto object-contain lg:h-[180px]"
              />
            </div>

            {/* Static Reach Stacker Entry */}
            <img
              src={UC_IMAGES.craneStaticDf}
              alt="Blue Konecranes reach stacker"
              className="uc-crane-static pointer-events-none absolute inset-0 z-10 h-full w-full object-contain object-left-bottom"
            />

            {/* 226-Frame AVIF Sequence Canvas */}
            <div className="uc-crane-canvas-wrap pointer-events-none absolute inset-0 z-10">
              <canvas ref={craneCanvasRef} className="block h-full w-full" />
            </div>

            {/* Waiting Semi-Truck Entering from Right */}
            <div className="uc-act1-truck pointer-events-none absolute bottom-[6%] right-[12%] z-20 w-[420px] lg:w-[540px]">
              <img
                src={UC_IMAGES.truckStaticFull}
                alt="Black semi-truck with cargo container"
                className="w-full h-auto"
              />
              <img
                src={UC_IMAGES.wheelFront}
                alt=""
                className="uc-act1-wheel absolute bottom-[2%] left-[12%] w-[11%]"
              />
              <img
                src={UC_IMAGES.wheelRear}
                alt=""
                className="uc-act1-wheel absolute bottom-[2%] right-[15%] w-[11%]"
              />
            </div>
          </div>
        </div>

        {/* ACT 2: Horizontal Truck Drive, Live Speedometer & 6 Services */}
        <div
          ref={act2Ref}
          data-header-theme="dark"
          className="relative h-[380vh] w-full bg-[#111111] text-white"
        >
          <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden bg-[#111111] pt-24">
            {/* Live Scroll-Velocity Speedometer */}
            <div
              className={`fixed bottom-8 right-8 z-50 flex items-baseline gap-2 rounded-full border border-white/15 bg-[#0C0C0C]/90 px-5 py-2.5 backdrop-blur-md transition-opacity duration-300 ${
                speedActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <span
                ref={speedValRef}
                className="font-mono text-2xl font-medium tabular-nums text-white"
              >
                00
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#FF5500]">
                km/h
              </span>
            </div>

            {/* Horizontal Service Track */}
            <div className="uc-cards-stage relative z-20 flex flex-1 items-center perspective-[1200px]">
              <div ref={trackRef} className="flex w-max items-stretch gap-8 px-10 lg:px-16">
                {/* Intro Header Block */}
                <div className="flex w-[440px] shrink-0 flex-col justify-center pr-8 lg:w-[540px]">
                  <p className="uc-mono-label mb-3 text-[11px] text-[#FF5500]">
                    02 / Integrated Network
                  </p>
                  <h2 className="uc-h2 text-white">
                    Everything your freight needs. Under one group.
                  </h2>
                  <p className="mt-5 text-sm leading-relaxed text-white/70 lg:text-base">
                    From air to sea, from customs clearance to final delivery, we bring decades of expertise across every freight discipline. Our integrated service network means one partner, one point of contact, and total visibility from origin to destination.
                  </p>
                  <div className="mt-7">
                    <Link to="/services" className="uc-btn uc-btn-white">
                      Our Services
                    </Link>
                  </div>
                </div>

                {/* 6 Service Cards */}
                {HOME_SERVICES.map((svc, idx) => (
                  <Link
                    key={svc.slug}
                    to={`/services#${svc.slug}`}
                    className="group flex w-[340px] shrink-0 flex-col justify-between rounded-sm border border-white/12 bg-[#171717] p-6 transition-colors hover:border-[#FF5500] lg:w-[390px]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-white/40">
                          0{idx + 1}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#FF5500] opacity-0 transition-opacity group-hover:opacity-100">
                          Explore →
                        </span>
                      </div>
                      <div className="my-5 flex h-[170px] items-center justify-center overflow-hidden rounded-sm bg-black/30 p-3">
                        <img
                          src={svc.imgUrl}
                          alt={svc.title}
                          className="h-full w-auto object-contain transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                      <h3 className="uc-h4 text-white">{svc.title}</h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-white/68">
                      {svc.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Bottom Road & Layered Semi-Truck / Rotation Canvas */}
            <div className="relative h-[28vh] w-full shrink-0 border-t border-white/10 bg-[#0C0C0C]">
              {/* Road Big SVG */}
              <img
                src={UC_IMAGES.roadLineBigSvg}
                alt=""
                aria-hidden="true"
                className="uc-road-big pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0"
              />
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px border-t-2 border-dashed border-white/20" />

              {/* Side Semi-Truck with Spinning Wheels */}
              <div className="uc-side-truck-layer pointer-events-none absolute bottom-[12%] left-[18%] z-10 flex items-end w-[540px] lg:w-[680px]">
                <div className="relative w-full">
                  <img
                    src={UC_IMAGES.truckOnlyContainer}
                    alt=""
                    className="w-[74%] h-auto"
                  />
                  <img
                    src={UC_IMAGES.truckOnlyCar}
                    alt=""
                    className="absolute bottom-0 right-[4%] w-[32%] h-auto"
                  />
                  <img
                    src={UC_IMAGES.wheelRear}
                    alt=""
                    className="uc-act2-wheel absolute bottom-[-6%] left-[10%] w-[8.5%]"
                  />
                  <img
                    src={UC_IMAGES.wheelRear}
                    alt=""
                    className="uc-act2-wheel absolute bottom-[-6%] left-[20%] w-[8.5%]"
                  />
                  <img
                    src={UC_IMAGES.wheelFront}
                    alt=""
                    className="uc-act2-wheel absolute bottom-[-6%] right-[11%] w-[8.5%]"
                  />
                </div>
              </div>

              {/* 45-Frame Truck Rotation AVIF Canvas */}
              <div className="uc-truck-rot-wrap pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                <canvas ref={truckRotCanvasRef} className="h-[115%] w-[640px] max-w-[90vw]" />
              </div>
            </div>
          </div>
        </div>

        {/* ACT 3: Vertical Highway, 90° Articulated Turn & 3 Milestones */}
        <div
          ref={act3Ref}
          data-header-theme="dark"
          className="relative min-h-[150vh] w-full overflow-hidden bg-[#0C0C0C] py-28 text-white"
        >
          {/* Vertical Road Line SVG */}
          <img
            src={UC_IMAGES.roadLineVerSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-full w-auto -translate-x-1/2 object-cover opacity-55"
          />

          {/* Top-Down Articulated Truck Turning 90° */}
          <div className="pointer-events-none relative z-10 flex justify-center">
            <div className="uc-top-truck-turn relative flex items-center justify-center">
              <img
                src={UC_IMAGES.containerTopView}
                alt="Top-down shipping container"
                className="uc-top-trailer h-16 w-auto lg:h-20"
              />
              <img
                src={UC_IMAGES.truckTopView}
                alt="Top-down semi-truck cab"
                className="uc-top-cab -ml-2 h-14 w-auto lg:h-16"
              />
            </div>
          </div>

          <div className="relative z-20 mx-auto mt-24 max-w-[1728px] px-6 lg:px-10">
            <div className="mx-auto max-w-[780px] text-center">
              <p className="uc-mono-label mb-3 text-[11px] text-[#FF5500]">
                03 / Execution
              </p>
              <h2 className="uc-h2 text-white">
                Reliability at every milestone
              </h2>
              <p className="mx-auto mt-5 max-w-[600px] text-base leading-relaxed text-white/70">
                With every service under one roof and one accountable team, your supply chain moves the way your business demands: predictably, transparently, and without excuses.
              </p>
            </div>

            <div className="uc-milestones-grid mt-20 grid grid-cols-1 gap-6 md:grid-cols-3">
              {HOME_MILESTONES.map((m, idx) => (
                <div
                  key={m.title}
                  className="uc-milestone-card flex flex-col justify-between rounded-sm border border-white/12 bg-[#141414]/90 p-8 backdrop-blur-sm"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <img src={m.iconUrl} alt="" className="h-12 w-12 object-contain" />
                      <span className="font-mono text-xs text-[#FF5500]">0{idx + 1}</span>
                    </div>
                    <h3 className="uc-h4 mt-8 text-white">{m.title}</h3>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-white/70">
                    {m.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════ MOBILE FALLBACK EXPERIENCE ═══════════════════ */}
      <div className="md:hidden bg-[#111111] text-white px-5 py-16">
        <p className="uc-mono-label mb-2 text-[11px] text-[#FF5500]">
          Our Services
        </p>
        <h2 className="uc-h2 text-white">
          Everything your freight needs. Under one group.
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-white/72">
          From air to sea, from customs clearance to final delivery, we bring decades of expertise across every freight discipline.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4">
          {HOME_SERVICES.map((svc, idx) => (
            <Link
              key={svc.slug}
              to={`/services#${svc.slug}`}
              className="rounded-sm border border-white/12 bg-[#181818] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#FF5500]">0{idx + 1}</span>
                <span className="font-mono text-[10px] uppercase text-white/45">Details →</span>
              </div>
              <img src={svc.imgUrl} alt={svc.title} className="my-4 h-36 w-full object-contain" loading="lazy" />
              <h3 className="uc-h4 text-white">{svc.title}</h3>
              <p className="mt-2 text-sm text-white/68">{svc.description}</p>
            </Link>
          ))}
        </div>

        <div className="mt-14 border-t border-white/12 pt-12">
          <h3 className="uc-h2 text-white">
            Built for businesses that can&apos;t afford disruption.
          </h3>
          <div className="mt-8 space-y-4">
            {HOME_MILESTONES.map((m, idx) => (
              <div key={m.title} className="rounded-sm border border-white/12 bg-[#181818] p-5">
                <div className="flex items-center gap-4">
                  <img src={m.iconUrl} alt="" className="h-10 w-10 object-contain" />
                  <h4 className="uc-h6 text-white">
                    0{idx + 1}. {m.title}
                  </h4>
                </div>
                <p className="mt-3 text-sm text-white/68">{m.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
