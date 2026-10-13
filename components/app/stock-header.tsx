'use client'

import { useState } from 'react'
import {
  StockDetail,
  formatStockPrice,
  formatStockPercent,
  formatLargeVolume,
  formatIndonesianDate,
} from '@/lib/signal-api'
import { Star, Share2, RefreshCw, Check } from 'lucide-react'

interface StockHeaderProps {
  detail: StockDetail
  onRefresh?: () => void
  isRefreshing?: boolean
}

export function StockHeader({
  detail,
  onRefresh,
  isRefreshing = false,
}: StockHeaderProps) {
  const [watchlistToast, setWatchlistToast] = useState(false)
  const [copiedToast, setCopiedToast] = useState(false)

  const handleWatchlist = () => {
    setWatchlistToast(true)
    setTimeout(() => setWatchlistToast(false), 2200)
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
              onClick={handleWatchlist}
              className="flex items-center gap-1.5 border border-white/10 bg-[#10151b] px-3 py-1.5 text-[#8898a6] hover:border-[var(--line)] hover:text-white transition-colors"
            >
              <Star size={13} className="text-[#647482]" />
              <span>Tambah ke watchlist</span>
            </button>
            {watchlistToast && (
              <div className="absolute right-0 top-full mt-1.5 z-40 whitespace-nowrap border border-[var(--cyan)]/40 bg-[#0c1219] px-2.5 py-1 text-[10px] text-[var(--cyan)] shadow-lg">
                Fitur watchlist segera hadir
              </div>
            )}
          </div>

          {/* Share */}
          <div className="relative">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 border border-white/10 bg-[#10151b] px-3 py-1.5 text-[#8898a6] hover:border-[var(--line)] hover:text-white transition-colors"
            >
              {copiedToast ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} className="text-[#647482]" />}
              <span>{copiedToast ? 'Tersalin' : 'Bagikan'}</span>
            </button>
          </div>

          {/* Refresh */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 border border-white/10 bg-[#10151b] px-3 py-1.5 text-[#8898a6] hover:border-[var(--line)] hover:text-white transition-colors disabled:opacity-50"
            title="Perbarui data pasar"
          >
            <RefreshCw
              size={13}
              className={`text-[#647482] ${isRefreshing ? 'animate-spin text-[var(--cyan)]' : ''}`}
            />
            <span className="hidden sm:inline">Perbarui</span>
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
    </div>
  )
}
