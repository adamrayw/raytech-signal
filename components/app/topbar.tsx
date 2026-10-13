'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, Bell, Menu } from 'lucide-react'

interface TopbarProps {
  breadcrumb?: string[]
  onOpenCommandPalette: () => void
  onToggleMobileMenu?: () => void
  marketStatus?: {
    isOpen: boolean
    label: string
  }
}

export function Topbar({
  breadcrumb = ['Signal', 'Ringkasan'],
  onOpenCommandPalette,
  onToggleMobileMenu,
  marketStatus,
}: TopbarProps) {
  const router = useRouter()
  const [bellOpen, setBellOpen] = useState(false)
  const [marketInfo, setMarketInfo] = useState<{
    isOpen: boolean
    label: string
  }>(
    marketStatus || {
      isOpen: false,
      label: 'Market tutup',
    }
  )

  useEffect(() => {
    if (marketStatus) {
      setMarketInfo(marketStatus)
      return
    }

    import('@/lib/signal-api').then(({ getMarketStatus }) => {
      getMarketStatus().then((status) => {
        setMarketInfo({
          isOpen: status.isOpen,
          label: status.label,
        })
      })
    })
  }, [marketStatus])

  return (
    <header className="sticky top-0 z-20 flex h-14 w-full items-center justify-between border-b border-[var(--line)] bg-[#080a0d]/90 px-4 md:px-6 backdrop-blur-md">
      {/* Left: Mobile hamburger & Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileMenu}
          className="text-[#73828d] hover:text-white md:hidden"
          aria-label="Buka menu navigasi"
        >
          <Menu size={18} />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-xs text-[#6e7e8c]">
          {breadcrumb.map((item, index) => {
            const isLast = index === breadcrumb.length - 1
            return (
              <span key={item} className="flex items-center gap-1.5">
                {index > 0 && <span className="text-[#3c4750]">/</span>}
                {isLast ? (
                  <strong className="font-normal text-[#eafcff]">{item}</strong>
                ) : (
                  <Link
                    href={index === 0 ? '/app' : '/app'}
                    className="hover:text-[var(--cyan)] transition-colors"
                  >
                    {item}
                  </Link>
                )}
              </span>
            )
          })}
        </nav>
      </div>

      {/* Center: Global Stock Search */}
      <div className="relative mx-4 hidden max-w-md flex-1 sm:block">
        <div
          onClick={onOpenCommandPalette}
          className="group flex h-8 w-full cursor-pointer items-center justify-between border border-[var(--line)] bg-[#0d1117] px-3 text-xs text-[#6e7e8d] transition-colors hover:border-[#354350]"
        >
          <div className="flex items-center gap-2">
            <Search size={13} className="text-[#596875] group-hover:text-[var(--cyan)]" />
            <span className="font-mono text-xs text-[#687682]">
              Cari saham IDX...
            </span>
          </div>
          <kbd className="border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-[#5e6d7a]">
            Ctrl K
          </kbd>
        </div>
      </div>

      {/* Right: Market status, IDX badge, Notification */}
      <div className="flex items-center gap-2.5 sm:gap-4 font-mono text-xs">
        {/* Mobile search trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="flex h-8 w-8 items-center justify-center text-[#73828d] hover:text-white sm:hidden"
          aria-label="Buka pencarian"
        >
          <Search size={16} />
        </button>

        {/* Market Badge */}
        <div className="hidden items-center gap-1.5 border border-white/5 bg-[#0d1117] px-2 py-1 text-[11px] sm:flex">
          <span className="text-[#5b6873]">Pasar:</span>
          <span className="font-semibold text-[#d4dde5]">IDX</span>
        </div>

        {/* Market Status */}
        {marketInfo.isOpen ? (
          <div className="flex items-center gap-1.5 border border-emerald-950/40 bg-emerald-950/20 px-2 py-1 text-[11px] text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="tracking-wide">{marketInfo.label || 'Pasar buka'}</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 border border-white/5 bg-[#0d1117] px-2 py-1 text-[11px] text-[#788896]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#526371]" />
            <span className="tracking-wide">{marketInfo.label || 'Market tutup'}</span>
          </div>
        )}

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setBellOpen(!bellOpen)}
            className="relative flex h-8 w-8 items-center justify-center border border-transparent text-[#73828d] transition-colors hover:border-[var(--line)] hover:bg-[#0d1117] hover:text-white"
            aria-label="Notifikasi"
          >
            <Bell size={14} />
            <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[var(--cyan)]" />
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-72 border border-[var(--line)] bg-[#0d1117] p-3 shadow-2xl z-50">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-2">
                <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)]">
                  NOTIFIKASI
                </span>
                <span className="font-mono text-[9px] text-[#5d6b77]">0 BARU</span>
              </div>
              <div className="py-4 text-center">
                <p className="font-mono text-xs text-[#818f9c]">Belum ada notifikasi baru.</p>
                <p className="mt-1 font-mono text-[10px] text-[#55636f]">
                  Pemberitahuan perubahan kondisi teknikal akan muncul di sini.
                </p>
              </div>
              <button
                onClick={() => setBellOpen(false)}
                className="w-full border-t border-[var(--line)] pt-2 font-mono text-[10px] text-[#6b7a87] hover:text-[var(--cyan)]"
              >
                Tutup
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
