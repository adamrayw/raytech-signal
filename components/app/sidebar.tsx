'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Search,
  Star,
  ChartNoAxesCombined,
  Sparkles,
  ArrowUpRight,
  BookOpen,
  Activity,
  Settings,
  X,
} from 'lucide-react'
import { useState, useEffect } from 'react'

interface SidebarProps {
  onOpenSearch: () => void
  onOpenMethodology: () => void
  onOpenStatus: () => void
  mobileOpen?: boolean
  onCloseMobile?: () => void
}

export function Sidebar({
  onOpenSearch,
  onOpenMethodology,
  onOpenStatus,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname()
  const [settingsNotice, setSettingsNotice] = useState(false)

  const isOverview = pathname === '/app'
  const isAnalyze = pathname.startsWith('/analyze')

  const handleSettingsClick = () => {
    setSettingsNotice(true)
    setTimeout(() => setSettingsNotice(false), 2000)
  }

  const [apiOnline, setApiOnline] = useState<boolean | null>(null)

  useEffect(() => {
    import('@/lib/signal-api').then(({ checkApiHealth }) => {
      checkApiHealth().then((isHealthy) => setApiOnline(isHealthy))
    })
  }, [])

  const content = (
    <div className="flex h-full w-full flex-col justify-between bg-[#0a0e14] border-r border-[var(--line)] select-none">
      {/* Top Brand Section */}
      <div>
        <div className="flex h-14 items-center justify-between border-b border-[var(--line)] px-5">
          <Link
            href="/app"
            className="flex items-center gap-2 font-mono text-[11px] tracking-widest text-[#69737c]"
          >
            <span>RAYTECH</span>
            <span className="text-[#3f4a52]">/</span>
            <strong className="font-semibold text-[#eafcff]">SIGNAL</strong>
          </Link>
          <div className="flex items-center gap-2">
            <span className="border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-[var(--cyan)]">
              BETA
            </span>
            {mobileOpen && (
              <button
                onClick={onCloseMobile}
                className="text-[#73828d] hover:text-white md:hidden"
                aria-label="Tutup navigasi"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Primary Navigation */}
        <div className="px-3 py-4">
          <div className="px-2 pb-2 font-mono text-[9px] tracking-wider text-[#54626e]">
            RUANG KERJA
          </div>
          <nav className="space-y-1">
            <Link
              href="/app"
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-2.5 py-2 font-mono text-xs transition-colors ${
                isOverview
                  ? 'border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 text-white font-medium'
                  : 'text-[#85939f] hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutDashboard
                  size={14}
                  className={isOverview ? 'text-[var(--cyan)]' : 'text-[#647482]'}
                />
                <span>Ringkasan</span>
              </div>
              {isOverview && (
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--cyan)]" />
              )}
            </Link>

            <button
              onClick={() => {
                onCloseMobile?.()
                onOpenSearch()
              }}
              className="flex w-full items-center justify-between px-2.5 py-2 text-left font-mono text-xs text-[#85939f] transition-colors hover:bg-white/5 hover:text-white"
            >
              <div className="flex items-center gap-2.5">
                <Search size={14} className="text-[#647482]" />
                <span>Cari</span>
              </div>
              <span className="border border-white/10 px-1 py-0.2 font-mono text-[9px] text-[#55636f]">
                ⌘K
              </span>
            </button>

            <div className="group relative flex items-center justify-between px-2.5 py-2 font-mono text-xs text-[#52606d] cursor-not-allowed">
              <div className="flex items-center gap-2.5">
                <Star size={14} className="text-[#404c57]" />
                <span>Watchlist</span>
              </div>
              <span className="border border-white/5 bg-white/5 px-1 py-0.5 text-[8px] tracking-wider text-[#687682]">
                Segera hadir
              </span>
            </div>

            <Link
              href="/analyze/BBCA"
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-2.5 py-2 font-mono text-xs transition-colors ${
                isAnalyze
                  ? 'border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 text-white font-medium'
                  : 'text-[#85939f] hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ChartNoAxesCombined
                  size={14}
                  className={isAnalyze ? 'text-[var(--cyan)]' : 'text-[#647482]'}
                />
                <span>Pasar</span>
              </div>
              <span className="font-mono text-[9px] text-[#5d6c78]">IDX</span>
            </Link>

            <div className="flex items-center justify-between px-2.5 py-2 font-mono text-xs text-[#9aa7b2]">
              <div className="flex items-center gap-2.5">
                <Sparkles size={14} className="text-[var(--cyan)]" />
                <span>Analisis AI</span>
              </div>
              <span className="border border-[var(--cyan)]/20 px-1 py-0.5 text-[8px] text-[var(--cyan)]">
                Beta
              </span>
            </div>
          </nav>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="border-t border-[var(--line)] p-3">
        <div className="space-y-1">
          <button
            onClick={() => {
              onCloseMobile?.()
              onOpenMethodology()
            }}
            className="flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left font-mono text-xs text-[#798895] transition-colors hover:text-white"
          >
            <BookOpen size={13} className="text-[#596875]" />
            <span>Metodologi</span>
          </button>

          <button
            onClick={() => {
              onCloseMobile?.()
              onOpenStatus()
            }}
            className="flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left font-mono text-xs text-[#798895] transition-colors hover:text-white"
          >
            <Activity size={13} className="text-[#596875]" />
            <span>Status</span>
          </button>

          <button
            onClick={handleSettingsClick}
            className="flex w-full items-center justify-between px-2.5 py-1.5 text-left font-mono text-xs text-[#798895] transition-colors hover:text-white"
          >
            <div className="flex items-center gap-2.5">
              <Settings size={13} className="text-[#596875]" />
              <span>Pengaturan</span>
            </div>
            {settingsNotice && (
              <span className="font-mono text-[9px] text-[var(--cyan)] animate-pulse">
                Default
              </span>
            )}
          </button>

          <a
            href="https://raytech.cloud"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-2.5 py-1.5 font-mono text-xs text-[#798895] transition-colors hover:text-[var(--cyan)]"
          >
            <span>Kembali ke Raytech</span>
            <ArrowUpRight size={12} className="text-[#596875]" />
          </a>
        </div>

        {/* Operational Indicator */}
        <div className="mt-4 flex items-center justify-between border border-white/5 bg-[#080b0f] px-2.5 py-2">
          <div className="flex items-center gap-2 font-mono text-[10px] text-[#8694a1]">
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${
                  apiOnline === false ? 'bg-[#ef7979]' : 'bg-[var(--cyan)]'
                }`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  apiOnline === false ? 'bg-[#ef7979]' : 'bg-[var(--cyan)]'
                }`}
              />
            </span>
            <span className="tracking-wider">
              {apiOnline === false ? 'SIGNAL BERMASALAH' : 'SIGNAL ONLINE'}
            </span>
          </div>
          <span className="font-mono text-[9px] text-[#556470]">V1</span>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden md:block w-[235px] shrink-0 h-screen sticky top-0 z-30">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-[260px] h-full shadow-2xl">
            {content}
          </div>
        </div>
      )}
    </>
  )
}
