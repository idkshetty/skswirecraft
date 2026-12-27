import React, { useState } from 'react'
import { ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { CONTACT_REASONS, OFFICE_LOCATIONS } from '../data/unitedCarriersContent'

export const ContactPage: React.FC = () => {
  const [reason, setReason] = useState(CONTACT_REASONS[0])
  const [form, setForm] = useState({
    fullName: '',
    company: '',
    email: '',
    phone: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="bg-[#FFFFFF] text-[#111111]">
      {/* Hero */}
      <section data-header-theme="dark" className="bg-[#111111] px-6 pb-20 pt-36 text-white lg:px-10 lg:pt-44">
        <div className="mx-auto max-w-[1728px]">
          <p className="uc-mono-label mb-4 text-xs text-[#FF5500]">Contact</p>
          <h1 className="uc-h1">Get in touch</h1>
          <p className="mt-5 max-w-[540px] text-lg text-white/72">
            Have a question or need support? Our team is here to help.
          </p>

          {/* Quick Contact Strip */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 lg:grid-cols-4">
            <div>
              <p className="font-mono text-[10px] uppercase text-white/45">Phone / WhatsApp</p>
              <a href="tel:+917349731672" className="mt-1 block font-heading text-2xl font-bold uppercase hover:text-[#FF5500]">
                +91 73497 31672
              </a>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase text-white/45">Working Hours</p>
              <p className="mt-1 font-heading text-2xl font-bold uppercase">Mon–Sat / 9AM–5:30PM</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase text-white/45">Quick Chat</p>
              <a
                href="https://wa.me/917349731672"
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-heading text-2xl font-bold uppercase hover:text-[#FF5500]"
              >
                WhatsApp <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase text-white/45">Email</p>
              <a
                href="mailto:info@skswirecraft.com"
                className="mt-1 block text-base font-medium hover:text-[#FF5500] break-all"
              >
                info@skswirecraft.com
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Book an Appointment Form */}
      <section data-header-theme="light" className="mx-auto max-w-[1728px] px-6 py-24 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="uc-h2">Book an appointment</h2>
            <p className="mt-4 max-w-[420px] text-base leading-relaxed text-[#111111]/72">
              Use the form below to tell us about your enquiry and we&apos;ll call you back to schedule an appointment. Our general response time is within one business day.
            </p>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-sm border border-[#111111]/12 bg-[#F4F4F4] p-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#FF5500]" />
                <h3 className="uc-h4 mt-5">Thanks for reaching out!</h3>
                <p className="mt-2 text-base text-[#111111]/70">
                  We&apos;ll get back to you shortly regarding <strong>{reason}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setForm({ fullName: '', company: '', email: '', phone: '', message: '' })
                  }}
                  className="uc-btn uc-btn-black mt-8"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form id="contact-form" onSubmit={onSubmit} className="space-y-8">
                {/* 12 Reason Radio Pills */}
                <div>
                  <label className="mb-3 block font-mono text-[11px] uppercase tracking-[0.08em] text-[#111111]/60">
                    Reason of enquiry
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CONTACT_REASONS.map((item) => {
                      const active = reason === item
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setReason(item)}
                          className={`uc-chip ${active ? 'uc-chip-active' : ''}`}
                        >
                          {item}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Fields */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="Full-name" className="mb-2 block font-mono text-[10px] uppercase text-[#111111]/55">
                      Full name *
                    </label>
                    <input
                      id="Full-name"
                      type="text"
                      required
                      placeholder="Your full name"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="w-full border-b border-[#111111]/25 bg-transparent py-3 text-base outline-none focus:border-[#FF5500]"
                    />
                  </div>
                  <div>
                    <label htmlFor="Company" className="mb-2 block font-mono text-[10px] uppercase text-[#111111]/55">
                      Company
                    </label>
                    <input
                      id="Company"
                      type="text"
                      placeholder="Company name"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      className="w-full border-b border-[#111111]/25 bg-transparent py-3 text-base outline-none focus:border-[#FF5500]"
                    />
                  </div>
                  <div>
                    <label htmlFor="Email" className="mb-2 block font-mono text-[10px] uppercase text-[#111111]/55">
                      Email *
                    </label>
                    <input
                      id="Email"
                      type="email"
                      required
                      placeholder="you@company.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full border-b border-[#111111]/25 bg-transparent py-3 text-base outline-none focus:border-[#FF5500]"
                    />
                  </div>
                  <div>
                    <label htmlFor="Phone" className="mb-2 block font-mono text-[10px] uppercase text-[#111111]/55">
                      Phone *
                    </label>
                    <input
                      id="Phone"
                      type="tel"
                      required
                      placeholder="Phone"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full border-b border-[#111111]/25 bg-transparent py-3 text-base outline-none focus:border-[#FF5500]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="Message" className="mb-2 block font-mono text-[10px] uppercase text-[#111111]/55">
                    Message
                  </label>
                  <textarea
                    id="Message"
                    rows={4}
                    placeholder="Your message"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full resize-none border-b border-[#111111]/25 bg-transparent py-3 text-base outline-none focus:border-[#FF5500]"
                  />
                </div>

                <button type="submit" className="uc-btn uc-btn-black !px-8 !py-4">
                  Send message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Bengaluru Plant & Regional Corridors */}
      <section data-header-theme="light" className="border-t border-[#111111]/10 bg-[#F4F4F4] px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-[1728px]">
          <p className="uc-mono-label mb-3 text-[11px] text-[#FF5500]">Locations</p>
          <h2 className="uc-h2 mb-12">Bengaluru Plant &amp; OEM Corridors</h2>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {OFFICE_LOCATIONS.map((loc) => (
              <div key={loc.title} className="flex flex-col justify-between rounded-sm border border-[#111111]/12 bg-white p-7">
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#FF5500]">{loc.title}</p>
                  <h3 className="uc-h4 mt-3">{loc.city}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-[#111111]/72">{loc.address}</p>
                </div>
                <a
                  href={loc.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-1 font-mono text-[11px] uppercase text-[#111111] hover:text-[#FF5500]"
                >
                  Direction on Google <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
