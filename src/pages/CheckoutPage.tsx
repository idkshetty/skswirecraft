import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { useCart } from '../context/CartContext'

export const CheckoutPage: React.FC = () => {
  const { items, subtotalAud, clearCart } = useCart()
  const [placed, setPlaced] = useState(false)

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault()
    setPlaced(true)
    clearCart()
  }

  return (
    <div className="bg-[#FFFFFF] text-[#111111]">
      <section data-header-theme="dark" className="bg-[#111111] px-6 pb-16 pt-36 text-white lg:px-10 lg:pt-44">
        <div className="mx-auto max-w-[1280px]">
          <p className="uc-mono-label mb-3 text-xs text-[#FF5500]">Checkout</p>
          <h1 className="uc-h1">Order Summary</h1>
        </div>
      </section>

      <section data-header-theme="light" className="mx-auto max-w-[1280px] px-6 py-20 lg:px-10">
        {placed ? (
          <div className="mx-auto max-w-[540px] rounded-sm border border-[#111111]/12 bg-[#F4F4F4] p-10 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#FF5500]" />
            <h2 className="uc-h2 mt-5">Order Confirmed</h2>
            <p className="mt-3 text-base text-[#111111]/72">
              This is a preview RFQ checkout — no payment was charged. Thank you for exploring SKS Wirecraft India Private Limited.
            </p>
            <Link to="/" className="uc-btn uc-btn-black mt-8">
              Return Home
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="uc-h4">Your cart is empty</h2>
            <Link to="/merchandises" className="uc-btn uc-btn-black mt-6">
              Browse Products
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <h2 className="uc-h4">Shipping Details</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <input required placeholder="Full name" className="border-b border-[#111111]/25 py-3 outline-none focus:border-[#FF5500]" />
                <input required type="email" placeholder="Email address" className="border-b border-[#111111]/25 py-3 outline-none focus:border-[#FF5500]" />
                <input required placeholder="Street address" className="border-b border-[#111111]/25 py-3 outline-none focus:border-[#FF5500] sm:col-span-2" />
                <input required placeholder="City" className="border-b border-[#111111]/25 py-3 outline-none focus:border-[#FF5500]" />
                <input required placeholder="Postcode" className="border-b border-[#111111]/25 py-3 outline-none focus:border-[#FF5500]" />
              </div>
              <p className="text-xs text-[#111111]/55">
                All prices in INR (₹), inclusive of applicable GST. Dispatch from our Bengaluru facility with invoice.
              </p>
            </div>

            <div className="rounded-sm border border-[#111111]/12 bg-[#F4F4F4] p-8 lg:col-span-5">
              <h2 className="uc-h4 mb-6">Your Items</h2>
              <ul className="divide-y divide-[#111111]/10">
                {items.map((item) => (
                  <li key={`${item.id}-${item.variant}`} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="font-mono text-[10px] uppercase text-[#111111]/55">
                        {item.variant} × {item.qty}
                      </p>
                    </div>
                    <span className="font-mono">₹{(item.priceAud * item.qty).toLocaleString('en-IN')}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center justify-between border-t border-[#111111]/15 pt-4">
                <span className="font-mono text-xs uppercase">Total (GST incl.)</span>
                <span className="font-heading text-2xl font-bold">₹{subtotalAud.toLocaleString('en-IN')}</span>
              </div>
              <button type="submit" className="uc-btn uc-btn-black mt-6 w-full">
                Place Order
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
