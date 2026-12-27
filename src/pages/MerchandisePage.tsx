import React, { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { MERCH_PRODUCTS } from '../data/unitedCarriersContent'
import { useCart } from '../context/CartContext'

export const MerchandisePage: React.FC = () => {
  const { addItem } = useCart()
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({})

  return (
    <div className="bg-[#FFFFFF] text-[#111111]">
      <section data-header-theme="dark" className="bg-[#111111] px-6 pb-20 pt-36 text-white lg:px-10 lg:pt-44">
        <div className="mx-auto max-w-[1728px]">
          <p className="uc-mono-label mb-4 text-xs text-[#FF5500]">Engineering Kits &amp; Assemblies</p>
          <h1 className="uc-h1">Products</h1>
          <p className="mt-5 max-w-[560px] text-lg text-white/72">
            Standard interconnect kits, crimp tool spares, and PDU modules. All prices in INR (₹), inclusive of GST.
          </p>
        </div>
      </section>

      <section data-header-theme="light" className="mx-auto max-w-[1728px] px-6 py-24 lg:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {MERCH_PRODUCTS.map((product) => {
            const activeVar = selectedVariants[product.id] ?? product.variants[0]
            return (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-sm border border-[#111111]/12 bg-white p-6"
              >
                <div>
                  <div className="flex aspect-square items-center justify-center rounded-sm bg-[#F4F4F4] p-6">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="h-3/4 w-auto object-contain"
                    />
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-[#FF5500]">
                      {product.category}
                    </span>
                    <span className="font-mono text-sm font-medium">
                      ₹{product.priceAud.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h2 className="uc-h4 mt-2">{product.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#111111]/68">
                    {product.description}
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariants((prev) => ({ ...prev, [product.id]: v }))}
                        className={`uc-chip uc-chip-sm ${activeVar === v ? 'uc-chip-active' : ''}`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      addItem({
                        id: product.id,
                        title: product.title,
                        variant: activeVar,
                        priceAud: product.priceAud,
                        image: product.image,
                      })
                    }
                    className="uc-btn uc-btn-black w-full"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Add to cart
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
