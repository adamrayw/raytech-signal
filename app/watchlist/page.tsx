'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  getWatchlist,
  removeFromWatchlist,
  getStockDetailApi,
  getStockAnalysisApi,
  formatStockPrice,
  formatStockPercent,
  formatNetForeign,
  type StockDetail,
  type StockAnalysis,
  type WatchlistItem,
  SignalApiError,
} from '@/lib/signal-api'
import { useAuth } from '@/lib/auth-context'
import { AppShell } from '@/components/app/app-shell'
import { Star, Search, Trash2, ArrowUpRight, AlertCircle, RefreshCw } from 'lucide-react'

interface EnrichedWatchlistItem {
  id: number
  symbol: string
  created_at: string
  detail: StockDetail | null
  analysis: StockAnalysis | null
  error: boolean
}

export default function WatchlistPage() {
  const router = useRouter()
  const { user, loading: authLoading, login } = useAuth()

  const [items, setItems] = useState<EnrichedWatchlistItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [serverError, setServerError] = useState<boolean>(false)
  const [removingSymbol, setRemovingSymbol] = useState<string | null>(null)
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setFeedbackToast(msg)
    setTimeout(() => setFeedbackToast(null), 2500)
  }

  const loadWatchlistData = useCallback(async () => {
    if (!user) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setServerError(false)

    try {
      const res = await getWatchlist()
      const rawItems: WatchlistItem[] = res.items || []

      if (rawItems.length === 0) {
        setItems([])
        setIsLoading(false)
        return
      }

      // Fetch stock detail and technical analysis for each symbol in parallel
      // Individual failures do NOT fail the whole watchlist
      const enriched = await Promise.all(
        rawItems.map(async (item) => {
          try {
            const [detail, analysis] = await Promise.all([
              getStockDetailApi(item.symbol).catch(() => null),
              getStockAnalysisApi(item.symbol).catch(() => null),
            ])

            return {
              id: item.id,
              symbol: item.symbol,
              created_at: item.created_at,
              detail,
              analysis,
              error: !detail && !analysis,
            }
          } catch {
            return {
              id: item.id,
              symbol: item.symbol,
              created_at: item.created_at,
              detail: null,
              analysis: null,
              error: true,
            }
          }
        })
      )

      setItems(enriched)
    } catch (err: unknown) {
      if (err instanceof SignalApiError && err.status === 401) {
        // Handled via user === null
        setItems([])
      } else {
        setServerError(true)
      }
    } finally {
      setIsLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!authLoading) {
      loadWatchlistData()
    }
  }, [authLoading, loadWatchlistData])

  const handleRemove = async (e: React.MouseEvent, symbol: string) => {
    e.stopPropagation()
    e.preventDefault()

    if (removingSymbol) return
    setRemovingSymbol(symbol)

    // Optimistic removal
    const prevItems = [...items]
    setItems((current) => current.filter((it) => it.symbol.toUpperCase() !== symbol.toUpperCase()))

    try {
      await removeFromWatchlist(symbol)
      showToast(`${symbol} dihapus dari watchlist`)
    } catch {
      // Rollback
      setItems(prevItems)
      showToast(`Gagal menghapus ${symbol}. Coba lagi.`)
    } finally {
      setRemovingSymbol(null)
    }
  }

  // Derive Trend label in Indonesian
  const getTrendLabel = (trend?: string) => {
    if (!trend) return 'Netral'
    const lower = trend.toLowerCase()
    if (lower === 'bullish') return 'Bullish'
    if (lower === 'bearish') return 'Bearish'
    return 'Netral'
  }

  const getTrendColor = (trend?: string) => {
    if (!trend) return 'text-[#8796a3] border-white/10 bg-white/5'
    const lower = trend.toLowerCase()
    if (lower === 'bullish') return 'text-emerald-400 border-emerald-950/50 bg-emerald-950/20'
    if (lower === 'bearish') return 'text-[#ef7979] border-red-950/50 bg-red-950/20'
    return 'text-[#9aa7b2] border-white/10 bg-white/5'
  }

  return (
    <AppShell breadcrumb={['Signal', 'Watchlist']}>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-[var(--line)] pb-4">
          <div>
            <div className="font-mono text-[10px] tracking-wider text-[var(--cyan)] uppercase">
              WATCHLIST
            </div>
            <h1 className="mt-1 font-mono text-xl sm:text-2xl font-light tracking-tight text-[#f0f6fc]">
              Saham yang Anda pantau
            </h1>
            <p className="mt-1 font-mono text-xs text-[#71808e]">
              Pantau kondisi teknikal dan level penting saham pilihan Anda.
            </p>
          </div>

          {user && !isLoading && items.length > 0 && (
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="border border-white/10 bg-[#0d1117] px-2.5 py-1 text-[11px] text-[#8696a4]">
                {items.length} Saham Dipantau
              </span>
              <button
                onClick={loadWatchlistData}
                className="flex items-center gap-1.5 border border-white/10 bg-[#0d1117] px-2.5 py-1 text-[11px] text-[#8696a4] hover:text-white transition-colors"
                title="Perbarui data watchlist"
              >
                <RefreshCw size={11} />
                <span>Segarkan</span>
              </button>
            </div>
          )}
        </div>

        {/* Toast Feedback */}
        {feedbackToast && (
          <div className="fixed bottom-6 right-6 z-50 border border-[var(--cyan)]/40 bg-[#0c1219] px-3.5 py-2 font-mono text-xs text-[var(--cyan)] shadow-2xl">
            {feedbackToast}
          </div>
        )}

        {/* 1. Loading State: Skeleton Rows */}
        {(authLoading || isLoading) && (
          <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5 space-y-3">
            <div className="h-4 w-48 animate-pulse bg-white/5 mb-4" />
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 w-full animate-pulse border border-white/5 bg-[#10151b] p-4 flex items-center justify-between"
              >
                <div className="space-y-2">
                  <div className="h-4 w-20 bg-white/10 rounded-xs" />
                  <div className="h-3 w-36 bg-white/5 rounded-xs" />
                </div>
                <div className="hidden sm:flex gap-4">
                  <div className="h-6 w-24 bg-white/5 rounded-xs" />
                  <div className="h-6 w-24 bg-white/5 rounded-xs" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 2. Unauthenticated State */}
        {!authLoading && !isLoading && !user && (
          <div className="border border-[var(--line)] bg-[#0d1117] p-8 sm:p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-white/10 bg-white/5 text-[#73828d]">
              <Star size={22} className="text-[var(--cyan)]" />
            </div>
            <h3 className="mt-4 font-mono text-base font-medium text-[#f0f6fc]">
              Simpan dan pantau saham pilihan Anda.
            </h3>
            <p className="mx-auto mt-2 max-w-md font-mono text-xs text-[#71808e] leading-relaxed">
              Masuk dengan akun Raytech Signal Anda untuk menyimpan saham favorit dan memantau status teknikal, RSI, support, serta resistance secara terpusat.
            </p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={login}
                className="flex items-center gap-2 border border-[var(--cyan)]/40 bg-[var(--cyan)]/15 px-4 py-2.5 font-mono text-xs font-medium text-[var(--cyan)] hover:bg-[var(--cyan)]/25 transition-colors shadow-lg"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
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
            </div>
          </div>
        )}

        {/* 3. Server Error State */}
        {!authLoading && !isLoading && user && serverError && (
          <div className="border border-[var(--line)] bg-[#0d1117] p-8 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center border border-red-950/40 bg-red-950/20 text-[#ef7979]">
              <AlertCircle size={20} />
            </div>
            <h3 className="mt-3 font-mono text-sm font-medium text-[#f0f6fc]">
              Watchlist sedang tidak dapat dimuat.
            </h3>
            <p className="mt-1 font-mono text-xs text-[#71808e]">
              Terjadi kendala saat menghubungkan ke server Raytech Signal.
            </p>
            <button
              onClick={loadWatchlistData}
              className="mt-4 border border-white/10 bg-white/5 px-4 py-2 font-mono text-xs text-white hover:bg-white/10 transition-colors"
            >
              Coba lagi
            </button>
          </div>
        )}

        {/* 4. Logged In, Empty Watchlist */}
        {!authLoading && !isLoading && user && !serverError && items.length === 0 && (
          <div className="border border-[var(--line)] bg-[#0d1117] p-8 sm:p-12 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center border border-white/10 bg-white/5 text-[#54626e]">
              <Star size={18} />
            </div>
            <h3 className="mt-3 font-mono text-sm font-medium text-[#f0f6fc]">
              Watchlist Anda masih kosong.
            </h3>
            <p className="mt-1 font-mono text-xs text-[#71808e] max-w-sm mx-auto">
              Tambahkan saham dari halaman analisis untuk memantaunya di sini.
            </p>
            <div className="mt-5">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 px-4 py-2 font-mono text-xs text-[var(--cyan)] hover:bg-[var(--cyan)]/20 transition-colors"
              >
                <Search size={13} />
                <span>Cari saham</span>
              </Link>
            </div>
          </div>
        )}

        {/* 5. Watchlist Items List */}
        {!authLoading && !isLoading && user && !serverError && items.length > 0 && (
          <div className="space-y-3">
            {items.map((item) => {
              const { symbol, detail, analysis, error } = item

              if (error || !detail) {
                return (
                  <div
                    key={symbol}
                    onClick={() => router.push(`/analyze/${symbol}`)}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between border border-white/5 bg-[#0d1117] p-4 transition-colors hover:border-[var(--line)] hover:bg-[#10151b] cursor-pointer"
                  >
                    <div>
                      <div className="font-mono text-base font-semibold text-[#f0f6fc] group-hover:text-[var(--cyan)] transition-colors">
                        {symbol}
                      </div>
                      <div className="font-mono text-xs text-[#6e7d8c]">
                        Data sementara tidak tersedia.
                      </div>
                    </div>
                    <div className="mt-3 sm:mt-0 flex items-center justify-between sm:justify-end gap-3 font-mono text-xs">
                      <span className="text-[11px] text-[#55636f]">
                        Klik untuk coba buka analisis
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleRemove(e, symbol)}
                        disabled={removingSymbol === symbol}
                        className="p-1.5 text-[#5d6d7a] hover:text-[#ef7979] transition-colors"
                        title="Hapus dari watchlist"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                )
              }

              const isPositive = detail.change > 0
              const isNegative = detail.change < 0
              const changeColor = isPositive
                ? 'text-emerald-400'
                : isNegative
                ? 'text-[#ef7979]'
                : 'text-[#9aa7b2]'

              const nearSupport =
                analysis &&
                analysis.support_distance_percent !== undefined &&
                Math.abs(analysis.support_distance_percent) <= 3

              const nearResistance =
                analysis &&
                analysis.resistance_distance_percent !== undefined &&
                Math.abs(analysis.resistance_distance_percent) <= 3

              const foreignInfo = formatNetForeign(detail.net_foreign)

              return (
                <div
                  key={symbol}
                  onClick={() => router.push(`/analyze/${symbol}`)}
                  className="group relative border border-white/5 bg-[#0d1117] p-4 transition-colors hover:border-[var(--line)] hover:bg-[#10151b] cursor-pointer"
                >
                  {/* Desktop Row Layout */}
                  <div className="hidden lg:grid lg:grid-cols-12 lg:items-center lg:gap-4 font-mono text-xs">
                    {/* Symbol & Name (col 3) */}
                    <div className="col-span-3 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-semibold text-[#f0f6fc] group-hover:text-[var(--cyan)] transition-colors">
                          {symbol}
                        </span>
                        <span className="border border-white/5 bg-white/5 px-1 py-0.2 text-[9px] text-[#6b7b89]">
                          IDX
                        </span>
                      </div>
                      <div className="text-[11px] text-[#71818f] truncate mt-0.5">
                        {detail.name}
                      </div>
                    </div>

                    {/* Price & Change (col 2) */}
                    <div className="col-span-2">
                      <div className="text-sm font-medium text-[#f0f6fc]">
                        Rp{formatStockPrice(detail.price)}
                      </div>
                      <div className={`text-[11px] ${changeColor} font-medium mt-0.5`}>
                        {formatStockPercent(detail.change_percent)}
                      </div>
                    </div>

                    {/* Trend & RSI & Proximity Badges (col 3) */}
                    <div className="col-span-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {analysis && (
                          <span
                            className={`border px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${getTrendColor(
                              analysis.trend
                            )}`}
                          >
                            {getTrendLabel(analysis.trend)}
                          </span>
                        )}
                        {analysis && analysis.rsi_14 !== undefined && (
                          <span className="border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-[#93a2b0]">
                            RSI {analysis.rsi_14.toFixed(1).replace('.', ',')}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        {nearSupport && (
                          <span className="border border-emerald-950/40 bg-emerald-950/20 px-1 py-0.2 text-[9px] text-emerald-400">
                            Dekat support
                          </span>
                        )}
                        {nearResistance && (
                          <span className="border border-red-950/40 bg-red-950/20 px-1 py-0.2 text-[9px] text-[#ef7979]">
                            Dekat resistance
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Support & Resistance (col 2) */}
                    <div className="col-span-2 text-[11px]">
                      {analysis ? (
                        <div className="space-y-0.5">
                          <div className="text-[#6d7d8b]">
                            S: <span className="text-[#cad6e0]">Rp{formatStockPrice(analysis.support)}</span>
                          </div>
                          <div className="text-[#6d7d8b]">
                            R: <span className="text-[#cad6e0]">Rp{formatStockPrice(analysis.resistance)}</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-[#55636f]">—</span>
                      )}
                    </div>

                    {/* Net Foreign & Remove Action (col 2) */}
                    <div className="col-span-2 flex items-center justify-between">
                      <div className="text-[11px]">
                        <span className="text-[#5e6e7c] block text-[9px] uppercase tracking-wider">
                          Net foreign
                        </span>
                        <span
                          className={
                            foreignInfo.isPositive
                              ? 'text-emerald-400'
                              : foreignInfo.isNeutral
                              ? 'text-[#7d8d9c]'
                              : 'text-[#ef7979]'
                          }
                        >
                          {foreignInfo.text}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => handleRemove(e, symbol)}
                          disabled={removingSymbol === symbol}
                          className="p-1.5 text-[#54626e] hover:text-[#ef7979] transition-colors rounded-xs"
                          title="Hapus dari Watchlist"
                          aria-label={`Hapus ${symbol} dari watchlist`}
                        >
                          <Trash2 size={13} />
                        </button>
                        <span className="text-[#52616e] group-hover:text-[var(--cyan)] transition-colors">
                          <ArrowUpRight size={13} />
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mobile & Tablet Compact Layout */}
                  <div className="lg:hidden space-y-2.5 font-mono text-xs">
                    {/* Top Row: Symbol, Price & Remove */}
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-semibold text-[#f0f6fc] group-hover:text-[var(--cyan)] transition-colors">
                            {symbol}
                          </span>
                          <span className="border border-white/5 bg-white/5 px-1 py-0.2 text-[9px] text-[#6b7b89]">
                            IDX
                          </span>
                        </div>
                        <div className="text-[11px] text-[#71818f] truncate max-w-[200px]">
                          {detail.name}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-sm font-medium text-[#f0f6fc]">
                            Rp{formatStockPrice(detail.price)}
                          </div>
                          <div className={`text-[11px] ${changeColor} font-medium`}>
                            {formatStockPercent(detail.change_percent)}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleRemove(e, symbol)}
                          disabled={removingSymbol === symbol}
                          className="p-1 text-[#54626e] hover:text-[#ef7979] transition-colors"
                          title="Hapus dari Watchlist"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Middle Row: Trend, RSI, Badges */}
                    <div className="flex items-center gap-2 flex-wrap text-[10px] border-t border-white/5 pt-2">
                      {analysis && (
                        <span
                          className={`border px-1.5 py-0.5 uppercase tracking-wider ${getTrendColor(
                            analysis.trend
                          )}`}
                        >
                          {getTrendLabel(analysis.trend)}
                        </span>
                      )}
                      {analysis && analysis.rsi_14 !== undefined && (
                        <span className="border border-white/10 bg-white/5 px-1.5 py-0.5 text-[#93a2b0]">
                          RSI {analysis.rsi_14.toFixed(1).replace('.', ',')}
                        </span>
                      )}
                      {nearSupport && (
                        <span className="border border-emerald-950/40 bg-emerald-950/20 px-1.5 py-0.5 text-emerald-400">
                          Dekat support
                        </span>
                      )}
                      {nearResistance && (
                        <span className="border border-red-950/40 bg-red-950/20 px-1.5 py-0.5 text-[#ef7979]">
                          Dekat resistance
                        </span>
                      )}
                    </div>

                    {/* Bottom Row: Support / Resistance & Net Foreign */}
                    {analysis && (
                      <div className="flex items-center justify-between text-[11px] text-[#6b7a87] pt-1">
                        <div>
                          <span>Support {formatStockPrice(analysis.support)}</span>
                          <span className="mx-2 text-[#3b4752]">·</span>
                          <span>Resistance {formatStockPrice(analysis.resistance)}</span>
                        </div>
                        {foreignInfo.text !== '0' && (
                          <span
                            className={
                              foreignInfo.isPositive
                                ? 'text-emerald-400'
                                : foreignInfo.isNeutral
                                ? 'text-[#7d8d9c]'
                                : 'text-[#ef7979]'
                            }
                          >
                            Asing {foreignInfo.text}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Footer Note */}
        <footer className="border-t border-[var(--line)] pt-4 font-mono text-[11px] text-[#55636f] flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span>RAYTECH / SIGNAL</span>
            <span>&bull;</span>
            <a href="https://raytech.cloud/terms" target="_blank" rel="noreferrer" className="text-[#8795a1] hover:text-[var(--cyan)] transition-colors no-underline">
              Syarat &amp; Ketentuan Layanan
            </a>
            <span>&bull;</span>
            <a href="https://raytech.cloud/privacy" target="_blank" rel="noreferrer" className="text-[#8795a1] hover:text-[var(--cyan)] transition-colors no-underline">
              Kebijakan Privasi Data
            </a>
          </div>
          <span>DATA IDX LANGSUNG &bull; BUKAN SARAN INVESTASI</span>
        </footer>
      </div>
    </AppShell>
  )
}
