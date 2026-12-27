import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { CartDrawer } from './CartDrawer'
import { ExactFooter } from './ExactFooter'
import { ExactHeader } from './ExactHeader'

interface LayoutProps {
  onReplayIntro?: () => void
}

export const Layout: React.FC<LayoutProps> = () => {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FFFFFF] text-[#111111]">
      <ExactHeader />
      <main className={isHome ? 'flex-1' : 'uc-inner-page flex-1'}>
        <Outlet />
      </main>
      <ExactFooter />
      <CartDrawer />
    </div>
  )
}
