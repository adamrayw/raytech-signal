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
  LogOut,
  ChevronUp,
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'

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
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { user, loading: authLoading, login, logout } = useAuth()

  const isOverview = pathname === '/app'
  const isMarket = pathname === '/market'
  const isWatchlist = pathname === '/watchlist'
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
            {/* 1. Ringkasan */}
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

            {/* 2. Pasar */}
            <Link
              href="/market"
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-2.5 py-2 font-mono text-xs transition-colors ${
                isMarket
                  ? 'border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 text-white font-medium'
                  : 'text-[#85939f] hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ChartNoAxesCombined
                  size={14}
                  className={isMarket ? 'text-[var(--cyan)]' : 'text-[#647482]'}
                />
                <span>Pasar</span>
              </div>
              {isMarket ? (
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--cyan)]" />
              ) : (
                <span className="font-mono text-[9px] text-[#5d6c78]">IDX</span>
              )}
            </Link>

            {/* 3. Watchlist */}
            <Link
              href="/watchlist"
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-2.5 py-2 font-mono text-xs transition-colors ${
                isWatchlist
                  ? 'border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 text-white font-medium'
                  : 'text-[#85939f] hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Star
                  size={14}
                  className={isWatchlist ? 'text-[var(--cyan)]' : 'text-[#647482]'}
                />
                <span>Watchlist</span>
              </div>
              {isWatchlist && (
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--cyan)]" />
              )}
            </Link>

            {/* 4. Cari */}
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

            {/* 5. Analisis AI */}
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

        {/* User Identity or Login CTA */}
        <div className="mt-3 pt-3 border-t border-[var(--line)]">
          {authLoading ? (
            <div className="h-9 w-full animate-pulse bg-white/5 border border-white/5" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex w-full items-center justify-between border border-white/5 bg-[#0d1117] p-2 text-left transition-colors hover:border-[var(--line)] hover:bg-[#131920]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.name || 'User'}
                      className="h-7 w-7 rounded-full border border-white/10 object-cover shrink-0"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--cyan)]/20 text-[var(--cyan)] font-mono text-xs font-semibold shrink-0">
                      {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-xs text-[#eafcff] font-medium truncate">
                      {user.name || 'Pengguna'}
                    </div>
                    <div className="font-mono text-[10px] text-[#6b7b89] truncate">
                      {user.email}
                    </div>
                  </div>
                </div>
                <ChevronUp
                  size={14}
                  className={`text-[#647482] transition-transform shrink-0 ${
                    userMenuOpen ? '' : 'rotate-180'
                  }`}
                />
              </button>

              {userMenuOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-1 border border-[var(--line)] bg-[#0d1117] p-1.5 shadow-2xl z-40">
                  <Link
                    href="/watchlist"
                    onClick={() => {
                      setUserMenuOpen(false)
                      onCloseMobile?.()
                    }}
                    className="flex items-center gap-2 px-2.5 py-1.5 font-mono text-xs text-[#85939f] hover:bg-white/5 hover:text-white transition-colors"
                  >
                    <Star size={13} className="text-[#647482]" />
                    <span>Watchlist</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false)
                      handleSettingsClick()
                    }}
                    className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left font-mono text-xs text-[#85939f] hover:bg-white/5 hover:text-white transition-colors"
                  >
                    <Settings size={13} className="text-[#647482]" />
                    <span>Pengaturan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false)
                      logout()
                    }}
                    className="flex w-full items-center gap-2 border-t border-[var(--line)] px-2.5 py-1.5 text-left font-mono text-xs text-[#ef7979] hover:bg-[#ef7979]/10 transition-colors"
                  >
                    <LogOut size={13} />
                    <span>Keluar</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={login}
              className="flex w-full items-center justify-center gap-2 border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 px-2.5 py-2 font-mono text-xs text-[var(--cyan)] hover:bg-[var(--cyan)]/20 transition-colors"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Masuk dengan Google</span>
            </button>
          )}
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
      <aside className="hidden md:block w-[235px] shrink-0 h-screen fixed left-0 top-0 z-30">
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
