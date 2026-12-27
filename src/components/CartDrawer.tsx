import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useLenis } from './motion/SmoothScrollProvider'

export const CartDrawer: React.FC = () => {
  const { items, isOpen, closeCart, updateQty, removeItem, subtotalAud } = useCart()
  const { stop, start } = useLenis()

  useEffect(() => {
    if (isOpen) stop()
    else start()
    return () => start()
  }, [isOpen, stop, start])

  return (
    <div
      className={`fixed inset-0 z-[200] transition-opacity duration-300 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!isOpen}
    >
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-xs"
        onClick={closeCart}
      />

      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-[#FFFFFF] text-[#111111] shadow-2xl transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        data-lenis-prevent
      >
        <div className="flex items-center justify-between border-b border-[#111111]/10 px-6 py-5">
          <h2 className="uc-h6 flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" />
            Your Cart
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#111111]/15 hover:bg-[#111111] hover:text-white transition-colors"
            aria-label="Close cart"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-heading text-xl font-bold uppercase">Your cart is empty</p>
              <p className="mt-2 max-w-[260px] text-sm text-[#111111]/60">
                Explore SKS Wirecraft sample kits and standard assemblies. All prices in INR (₹), inclusive of GST.
              </p>
              <Link
                to="/merchandises"
                onClick={closeCart}
                className="uc-btn uc-btn-black mt-6"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#111111]/10">
              {items.map((item) => (
                <li key={`${item.id}-${item.variant}`} className="flex gap-4 py-4">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-20 w-20 rounded-md bg-[#F4F4F4] object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-heading text-sm font-bold uppercase">{item.title}</p>
                        <p className="font-mono text-[10px] uppercase text-[#111111]/55">
                          Option: {item.variant}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id, item.variant)}
                        className="text-[#111111]/40 hover:text-[#FF5500] transition-colors"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-[#111111]/20">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.variant, item.qty - 1)}
                          className="p-1.5 hover:text-[#FF5500]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.variant, item.qty + 1)}
                          className="p-1.5 hover:text-[#FF5500]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="font-mono text-sm font-medium">
                        ₹{(item.priceAud * item.qty).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-[#111111]/10 bg-[#F4F4F4] px-6 py-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.06em] text-[#111111]/65">
              Estimated total
            </span>
            <span className="font-heading text-xl font-bold uppercase">
              ₹{subtotalAud.toLocaleString('en-IN')}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#111111]/55">
            Taxes and Shipping calculated at checkout.
          </p>
          <Link
            to="/checkout"
            onClick={closeCart}
            className="uc-btn uc-btn-black mt-4 w-full"
          >
            Proceed to Checkout
          </Link>
        </div>
      </aside>
    </div>
  )
}
