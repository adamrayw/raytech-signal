'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from './sidebar'
import { Topbar } from './topbar'
import { CommandPalette } from './command-palette'
import { MethodologyModal } from './methodology-modal'
import { StatusModal } from './status-modal'
import { LivePriceMarquee } from '@/components/live-price-marquee'

interface AppShellProps {
  children: React.ReactNode
  breadcrumb?: string[]
  marketStatus?: {
    isOpen: boolean
    label: string
  }
  showMarquee?: boolean
}

export function AppShell({ children, breadcrumb, marketStatus, showMarquee = true }: AppShellProps) {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [methodologyOpen, setMethodologyOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Listen for Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="min-h-screen bg-[#080a0d] text-[#e7edf2]">
      {/* Sidebar */}
      <Sidebar
        onOpenSearch={() => setCommandPaletteOpen(true)}
        onOpenMethodology={() => setMethodologyOpen(true)}
        onOpenStatus={() => setStatusOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0 md:pl-[235px]">
        <Topbar
          breadcrumb={breadcrumb}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
          marketStatus={marketStatus}
        />

        {showMarquee && <LivePriceMarquee />}

        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Global Modals */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenMethodology={() => setMethodologyOpen(true)}
      />

      <MethodologyModal
        isOpen={methodologyOpen}
        onClose={() => setMethodologyOpen(false)}
      />

      <StatusModal
        isOpen={statusOpen}
        onClose={() => setStatusOpen(false)}
      />
    </div>
  )
}
