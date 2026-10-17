'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  StockDetail,
  StockAnalysis,
  formatStockPrice,
  formatStockPercent,
  formatLargeVolume,
  formatIndonesianDate,
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  getAlerts,
} from '@/lib/signal-api'
import { Star, Share2, RefreshCw, Check, X, Bell } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { CreateAlertModal } from './create-alert-modal'

interface StockHeaderProps {
  detail: StockDetail
  analysis?: StockAnalysis | null
  onRefresh?: () => void
  isRefreshing?: boolean
}

export function StockHeader({
  detail,
  analysis,
  onRefresh,
  isRefreshing = false,
}: StockHeaderProps) {
  const { user, login } = useAuth()
  const [isInWatchlist, setIsInWatchlist] = useState<boolean>(false)
  const [isTogglingWatchlist, setIsTogglingWatchlist] = useState<boolean>(false)
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false)
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null)
  const [copiedToast, setCopiedToast] = useState<boolean>(false)
  const [alertModalOpen, setAlertModalOpen] = useState<boolean>(false)
  const [activeAlertCount, setActiveAlertCount] = useState<number>(0)

  // Check if current stock is in user's watchlist
  useEffect(() => {
    if (!user) {
      setIsInWatchlist(false)
      return
    }

    let isMounted = true
    getWatchlist()
      .then((res) => {
        if (!isMounted) return
        const found = res.items.some(
          (item) => item.symbol.toUpperCase() === detail.symbol.toUpperCase()
        )
        setIsInWatchlist(found)
      })
      .catch(() => {
        // Unauthenticated or network error - ignore silently
      })

    return () => {
      isMounted = false
    }
  }, [user, detail.symbol])

  // Check active alerts for this ticker
  const fetchAlertCount = useCallback(async () => {
    if (!user) {
      setActiveAlertCount(0)
      return
    }
    try {
      const res = await getAlerts()
      const count = res.items.filter(
        (a) =>
          a.symbol.trim().toUpperCase() === detail.symbol.trim().toUpperCase() &&
          a.is_active
      ).length
      setActiveAlertCount(count)
    } catch {
      setActiveAlertCount(0)
    }
  }, [user, detail.symbol])

  useEffect(() => {
    fetchAlertCount()
  }, [fetchAlertCount])

  const showToast = (msg: string) => {
    setFeedbackToast(msg)
    setTimeout(() => setFeedbackToast(null), 2500)
  }

  const handleWatchlistClick = async () => {
    if (!user) {
      setAuthModalOpen(true)
      return
    }

    if (isTogglingWatchlist) return
    setIsTogglingWatchlist(true)

    const prevStatus = isInWatchlist
    // Optimistic update
    setIsInWatchlist(!prevStatus)

    try {
      if (prevStatus) {
        await removeFromWatchlist(detail.symbol)
        showToast('Dihapus dari watchlist')
      } else {
        await addToWatchlist(detail.symbol)
        showToast('Ditambahkan ke watchlist')
      }
    } catch (err: unknown) {
      // Rollback
      setIsInWatchlist(prevStatus)
      showToast('Gagal memperbarui watchlist. Coba lagi.')
    } finally {
      setIsTogglingWatchlist(false)
    }
  }

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.href)
      setCopiedToast(true)
      setTimeout(() => setCopiedToast(false), 2000)
    }
  }

  const isPositive = detail.change > 0
  const isNegative = detail.change < 0
  const isNeutral = detail.change === 0

  const changeColor = isPositive
    ? 'text-emerald-400'
    : isNegative
    ? 'text-[#ef7979]'
    : 'text-[#9aa7b2]'

  const isOpen = detail.market_state?.toLowerCase() === 'open'

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-6">
      {/* Top Meta Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#637381]">
          <span className="text-[var(--cyan)]">{detail.market || 'IDX'}</span>
          <span className="text-[#3c4852]">/</span>
          <span>Ekuitas Indonesia</span>
          <span className="text-[#3c4852]">/</span>
          <span className="text-[#e2ecf4] font-semibold">{detail.symbol}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Real Market Status from API */}
          <div
            className={`flex items-center gap-1.5 font-mono text-[10px] px-2 py-0.5 border ${
              isOpen
                ? 'text-emerald-400 border-emerald-950/50 bg-emerald-950/20'
                : 'text-[#9aa7b2] border-white/10 bg-white/5'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-[#73828d]'
              }`}
            />
            <span>{detail.market_label || (isOpen ? 'Pasar buka' : 'Market tutup')}</span>
          </div>

          <span className="font-mono text-[10px] text-[#5b6a77] hidden sm:inline">
            Data {formatIndonesianDate(detail.source_date)} · {detail.served_ts} WIB
          </span>
        </div>
      </div>

      {/* Main Quote & Actions Row */}
      <div className="mt-4 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        {/* Ticker & Price */}
        <div>
          <div className="flex items-baseline gap-3">
            <h1 className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-[#f0f6fc]">
              {detail.symbol}
            </h1>
            <span className="font-mono text-sm text-[#7e8e9c]">
              {detail.name}
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-mono text-2xl sm:text-3xl font-light text-[#f0f6fc]">
              Rp{formatStockPrice(detail.price)}
            </span>
            <div className={`flex items-center gap-1.5 font-mono text-sm font-medium ${changeColor}`}>
              <span>
                {isPositive ? `+${detail.change}` : detail.change}
              </span>
              <span>
                ({formatStockPercent(detail.change_percent)})
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#5c6b77]">{detail.currency || 'IDR'}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 font-mono text-xs">
          {/* Watchlist */}
          <div className="relative">
            <button
              onClick={handleWatchlistClick}
              disabled={isTogglingWatchlist}
              className={`flex h-8 items-center gap-1.5 px-3 py-1.5 font-mono text-xs transition-colors border ${
                isInWatchlist
                  ? 'border-[var(--cyan)]/40 bg-[var(--cyan)]/10 text-[var(--cyan)]'
                  : 'border-white/10 bg-[#10151b] text-[#8898a6] hover:border-[var(--line)] hover:text-white'
              }`}
            >
              <Star
                size={13}
                className={isInWatchlist ? 'fill-[var(--cyan)] text-[var(--cyan)]' : 'text-[#647482]'}
              />
              <span className="whitespace-nowrap">
                {isInWatchlist ? (
                  'Di Watchlist'
                ) : (
                  <>
                    <span className="hidden sm:inline">Tambah ke </span>Watchlist
                  </>
                )}
              </span>
            </button>
            {feedbackToast && (
              <div className="absolute right-0 top-full mt-1.5 z-40 whitespace-nowrap border border-[var(--cyan)]/40 bg-[#0c1219] px-2.5 py-1 text-[10px] text-[var(--cyan)] shadow-lg">
                {feedbackToast}
              </div>
            )}
          </div>

          {/* Buat Alert */}
          <button
            onClick={() => setAlertModalOpen(true)}
            className={`flex h-8 items-center gap-1.5 px-2.5 sm:px-3 py-1.5 font-mono text-xs transition-colors border cursor-pointer ${
              activeAlertCount > 0
                ? 'border-[var(--cyan)]/40 bg-[var(--cyan)]/10 text-[var(--cyan)]'
                : 'border-white/10 bg-[#10151b] text-[#8898a6] hover:border-[var(--line)] hover:text-white'
            }`}
            title="Buat notifikasi target harga atau indikator teknikal"
          >
            <Bell
              size={13}
              className={activeAlertCount > 0 ? 'text-[var(--cyan)] fill-[var(--cyan)]/20' : 'text-[#647482]'}
            />
            <span className="whitespace-nowrap">
              {activeAlertCount > 0 ? (
                <>
                  Alert <span className="text-[10px] opacity-80">· {activeAlertCount}</span>
                </>
              ) : (
                'Buat Alert'
              )}
            </span>
          </button>

          {/* Share */}
          <div className="relative">
            <button
              onClick={handleShare}
              className="flex h-8 items-center gap-1.5 border border-white/10 bg-[#10151b] px-3 py-1.5 text-[#8898a6] hover:border-[var(--line)] hover:text-white transition-colors"
            >
              {copiedToast ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} className="text-[#647482]" />}
              <span className="whitespace-nowrap">{copiedToast ? 'Tersalin' : 'Bagikan'}</span>
            </button>
          </div>

          {/* Refresh */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex h-8 items-center justify-center gap-1.5 border border-white/10 bg-[#10151b] px-2.5 sm:px-3 py-1.5 text-[#8898a6] hover:border-[var(--line)] hover:text-white transition-colors disabled:opacity-50"
            title="Perbarui data pasar"
          >
            <RefreshCw
              size={13}
              className={`text-[#647482] ${isRefreshing ? 'animate-spin text-[var(--cyan)]' : ''}`}
            />
            <span className="hidden sm:inline whitespace-nowrap">Perbarui</span>
          </button>
        </div>
      </div>

      {/* Market Data Strip: Open, High, Low, Penutupan sebelumnya, Volume */}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-0 border-t border-l border-[var(--line)] font-mono text-xs">
        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3">
          <span className="text-[10px] tracking-wider text-[#687784] uppercase block">
            Open
          </span>
          <span className="mt-1 text-sm font-medium text-[#e2edf6] block">
            {formatStockPrice(detail.open)}
          </span>
        </div>

        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3">
          <span className="text-[10px] tracking-wider text-[#687784] uppercase block">
            High
          </span>
          <span className="mt-1 text-sm font-medium text-[#e2edf6] block">
            {formatStockPrice(detail.high)}
          </span>
        </div>

        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3">
          <span className="text-[10px] tracking-wider text-[#687784] uppercase block">
            Low
          </span>
          <span className="mt-1 text-sm font-medium text-[#e2edf6] block">
            {formatStockPrice(detail.low)}
          </span>
        </div>

        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3">
          <span className="text-[10px] tracking-wider text-[#687784] uppercase block">
            Penutupan Sebelumnya
          </span>
          <span className="mt-1 text-sm font-medium text-[#e2edf6] block">
            {formatStockPrice(detail.previous_close)}
          </span>
        </div>

        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3 col-span-2 sm:col-span-1">
          <span className="text-[10px] tracking-wider text-[#687784] uppercase block">
            Volume
          </span>
          <span className="mt-1 text-sm font-medium text-[#e2edf6] block">
            {formatLargeVolume(detail.volume)}
          </span>
        </div>
      </div>

      {/* Compact Auth Prompt Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div
            className="fixed inset-0"
            onClick={() => setAuthModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm border border-[var(--line)] bg-[#0d1117] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-[#69737c]">
                <span>RAYTECH</span>
                <span className="text-[#3f4a52]">/</span>
                <strong className="font-semibold text-[#eafcff]">SIGNAL</strong>
              </div>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="text-[#647482] hover:text-white transition-colors"
                aria-label="Tutup dialog"
              >
                <X size={16} />
              </button>
            </div>

            <div className="py-4">
              <p className="font-mono text-xs text-[#d1dce5] leading-relaxed">
                Simpan saham ke watchlist dengan masuk ke Raytech Signal.
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#6b7b89]">
                Pantau level teknikal dan kondisi pasar saham pilihan Anda secara konsisten.
              </p>
            </div>

            <div className="mt-2 space-y-2">
              <button
                type="button"
                onClick={login}
                className="flex w-full items-center justify-center gap-2 border border-[var(--cyan)]/40 bg-[var(--cyan)]/15 px-3 py-2 font-mono text-xs font-medium text-[var(--cyan)] hover:bg-[var(--cyan)]/25 transition-colors"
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

              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="w-full text-center font-mono text-[11px] text-[#6b7b89] hover:text-white transition-colors py-1"
              >
                Nanti saja
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Alert Modal */}
      <CreateAlertModal
        isOpen={alertModalOpen}
        onClose={() => setAlertModalOpen(false)}
        symbol={detail.symbol}
        currentPrice={detail.price}
        support={analysis?.support}
        resistance={analysis?.resistance}
        onAlertChange={fetchAlertCount}
      />
    </div>
  )
}
