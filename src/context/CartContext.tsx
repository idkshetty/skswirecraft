import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

export interface CartItem {
  id: string
  title: string
  variant: string
  priceAud: number
  image: string
  qty: number
}

interface CartContextValue {
  items: CartItem[]
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
  addItem: (item: Omit<CartItem, 'qty'>, qty?: number) => void
  removeItem: (id: string, variant: string) => void
  updateQty: (id: string, variant: string, qty: number) => void
  clearCart: () => void
  totalCount: number
  subtotalAud: number
}

const CartContext = createContext<CartContextValue | null>(null)

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)

  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])
  const toggleCart = useCallback(() => setIsOpen((v) => !v), [])

  const addItem = useCallback((incoming: Omit<CartItem, 'qty'>, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === incoming.id && i.variant === incoming.variant)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: next[idx].qty + qty }
        return next
      }
      return [...prev, { ...incoming, qty }]
    })
    setIsOpen(true)
  }, [])

  const removeItem = useCallback((id: string, variant: string) => {
    setItems((prev) => prev.filter((i) => !(i.id === id && i.variant === variant)))
  }, [])

  const updateQty = useCallback((id: string, variant: string, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => !(i.id === id && i.variant === variant)))
      return
    }
    setItems((prev) =>
      prev.map((i) => (i.id === id && i.variant === variant ? { ...i, qty } : i)),
    )
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const totalCount = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items])
  const subtotalAud = useMemo(() => items.reduce((s, i) => s + i.qty * i.priceAud, 0), [items])

  const value = useMemo(
    () => ({
      items,
      isOpen,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      removeItem,
      updateQty,
      clearCart,
      totalCount,
      subtotalAud,
    }),
    [items, isOpen, openCart, closeCart, toggleCart, addItem, removeItem, updateQty, clearCart, totalCount, subtotalAud],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
