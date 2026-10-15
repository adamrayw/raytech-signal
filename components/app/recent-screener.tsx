'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  getMarketScreenerApi,
  getMarketQuotesApi,
  cleanScreenerCategory,
  formatStockPrice,
  formatStockPercent,
  formatStockDecimal,
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  type MarketScreenerItem,
  type MarketQuoteItem,
} from '@/lib/signal-api'
import { useAuth } from '@/lib/auth-context'
import { ArrowRight, AlertCircle, Star, TrendingUp, ShieldAlert, Sparkles } from 'lucide-react'

interface RecentScreenerProps {
  showLinkToMarket?: boolean
  limit?: number
}

export function RecentScreener({
  showLinkToMarket = true,
  limit = 8,
}: RecentScreenerProps = {}) {
  const router = useRouter()
  const { user } = useAuth()

  const [signals, setSignals] = useState<MarketScreenerItem[]>([])
  const [quotes, setQuotes] = useState<Record<string, MarketQuoteItem>>({})
  const [watchlistSymbols, setWatchlistSymbols] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [hasError, setHasError] = useState<boolean>(false)

  // Fetch Screener + Single Batch Quotes
  const loadScreenerData = useCallback(async () => {
    setIsLoading(true)
    setHasError(false)

    try {
      const data = await getMarketScreenerApi()
      const rawSignals = data.signals || []
      const sliced = rawSignals.slice(0, limit)
      setSignals(sliced)

      // Fetch batch quotes in ONE single request for all displayed tickers
      const symbols = sliced.map((s) => s.symbol)
      if (symbols.length > 0) {
        try {
          const quotesRes = await getMarketQuotesApi(symbols)
          if (quotesRes && quotesRes.stocks) {
            setQuotes(quotesRes.stocks)
          }
        } catch (quoteErr) {
          console.warn('Gagal memuat batch quotes screener:', quoteErr)
        }
      }
    } catch (err) {
      console.warn('Gagal memuat sinyal screener:', err)
      setHasError(true)
    } finally {
      setIsLoading(false)
    }
  }, [limit])

  useEffect(() => {
    loadScreenerData()
  }, [loadScreenerData])

  // Sync Watchlist for Star Icon
  useEffect(() => {
    if (!user) {
      setWatchlistSymbols(new Set())
      return
    }

    getWatchlist()
      .then((res) => {
        const set = new Set((res.items || []).map((i) => i.symbol.toUpperCase()))
        setWatchlistSymbols(set)
      })
      .catch(() => {
        // Ignore silently
      })
  }, [user])

  // Watchlist Toggle
  const handleToggleWatchlist = async (e: React.MouseEvent, symbol: string) => {
    e.stopPropagation()
    e.preventDefault()

    if (!user) {
      router.push(`/analyze/${symbol}`)
      return
    }

    const norm = symbol.toUpperCase()
    const nextSet = new Set(watchlistSymbols)
    const isSaved = nextSet.has(norm)

    if (isSaved) {
      nextSet.delete(norm)
      setWatchlistSymbols(nextSet)
      try {
        await removeFromWatchlist(symbol)
      } catch {
        nextSet.add(norm)
        setWatchlistSymbols(new Set(nextSet))
      }
    } else {
      nextSet.add(norm)
      setWatchlistSymbols(nextSet)
      try {
        await addToWatchlist(symbol)
      } catch {
        nextSet.delete(norm)
        setWatchlistSymbols(new Set(nextSet))
      }
    }
  }

  // Category semantic styling
  const getCategoryTheme = (category: string) => {
    const upper = category.toUpperCase()
    if (upper.includes('BERSIH')) {
      return {
        dotColor: 'bg-emerald-400',
        textColor: 'text-emerald-400',
        borderColor: 'border-emerald-950/60 bg-emerald-950/15',
        description: 'Pola historis kuat dan teknikal terkonfirmasi bersih',
      }
    }
    if (upper.includes('SENYAP') && upper.includes('SINYAL')) {
      return {
        dotColor: 'bg-[var(--cyan)]',
        textColor: 'text-[var(--cyan)]',
        borderColor: 'border-[var(--cyan)]/25 bg-[var(--cyan)]/5',
        description: 'Pola historis kuat tapi masih sepi/belum ramai',
      }
    }
    if (upper.includes('TELAT')) {
      return {
        dotColor: 'bg-amber-400',
        textColor: 'text-amber-400',
        borderColor: 'border-amber-950/60 bg-amber-950/15',
        description: 'Pola historis kuat, tapi entry sudah panas/mengejar',
      }
    }
    if (upper.includes('AKUMULASI')) {
      return {
        dotColor: 'bg-indigo-400',
        textColor: 'text-indigo-400',
        borderColor: 'border-indigo-950/60 bg-indigo-950/15',
        description: 'Akumulasi senyap versi base-only, belum ada edge historis khusus',
      }
    }
    return {
      dotColor: 'bg-[var(--cyan)]',
      textColor: 'text-[#e2ecf5]',
      borderColor: 'border-white/10 bg-white/5',
      description: 'Kandidat pola teknikal & akumulasi broker',
    }
  }

  // Indonesian formatters for screener metrics
  const formatWrBadge = (val: number | null | undefined) => {
    if (val === null || val === undefined || isNaN(val)) return 'WR -'
    return `WR ${formatStockDecimal(val, 1)}%`
  }

  const formatPotentialBadge = (val: number | null | undefined) => {
    if (val === null || val === undefined || isNaN(val)) return 'Potensi -'
    const sign = val > 0 ? '+' : ''
    return `Potensi ${sign}${formatStockDecimal(val, 1)}%`
  }

  const formatDrawdownBadge = (val: number | null | undefined) => {
    if (val === null || val === undefined || isNaN(val)) return 'DD -'
    const sign = val > 0 ? '+' : ''
    return `DD ${sign}${formatStockDecimal(val, 1)}%`
  }

  return (
    <section aria-label="Sinyal Screener Terbaru" className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[var(--line)] pb-3">
        <div>
          <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)] uppercase">
            SCREENER TEKNIKAL
          </span>
          <h3 className="mt-0.5 font-mono text-sm font-medium text-[#e7edf2]">
            Sinyal Screener Terbaru
          </h3>
          <p className="mt-0.5 font-mono text-[11px] text-[#6a7985]">
            Kandidat saham yang memenuhi kriteria screener teknikal dan akumulasi broker terbaru.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto shrink-0 font-mono text-[11px]">
          <span className="border border-white/5 bg-white/5 px-1.5 py-0.5 text-[9px] text-[#6a7a88]">
            IDX
          </span>
          {showLinkToMarket && (
            <Link
              href="/market"
              className="inline-flex items-center gap-1 text-[#8696a4] hover:text-[var(--cyan)] transition-colors"
            >
              <span>Lihat Semua</span>
              <ArrowRight size={11} />
            </Link>
          )}
        </div>
      </div>

      {/* Loading Skeleton (Card Grid) */}
      {isLoading && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].slice(0, Math.min(limit, 8)).map((i) => (
            <div
              key={i}
              className="h-[235px] w-full animate-pulse border border-white/5 bg-[#10151b] p-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="h-5 w-16 bg-white/10 rounded-xs" />
                  <div className="h-4 w-4 bg-white/5 rounded-xs" />
                </div>
                <div className="h-3 w-32 bg-white/5 rounded-xs" />
              </div>
              <div className="flex gap-2">
                <div className="h-5 w-16 bg-white/5 rounded-full" />
                <div className="h-5 w-20 bg-white/5 rounded-full" />
                <div className="h-5 w-14 bg-white/5 rounded-full" />
              </div>
              <div className="h-12 w-full bg-white/5 rounded-xs" />
              <div className="h-4 w-full bg-white/5 rounded-xs" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && hasError && (
        <div className="mt-4 p-5 text-center border border-white/5 bg-[#10151b]">
          <div className="flex items-center justify-center gap-2 text-[#8696a4] font-mono text-xs">
            <AlertCircle size={14} className="text-[#ef7979]" />
            <span>Sinyal screener sedang tidak tersedia.</span>
          </div>
          <button
            onClick={loadScreenerData}
            className="mt-2 text-[11px] font-mono text-[var(--cyan)] hover:underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* CARD GRID LAYOUT */}
      {!isLoading && !hasError && signals.length > 0 && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          {signals.map((item) => {
            const cleanCategory = cleanScreenerCategory(item.category)
            const theme = getCategoryTheme(cleanCategory)
            const quote = quotes[item.symbol.toUpperCase()]
            const isSaved = watchlistSymbols.has(item.symbol.toUpperCase())

            const isPositive = quote ? quote.change > 0 : false
            const isNegative = quote ? quote.change < 0 : false
            const changeColor = isPositive
              ? 'text-emerald-400'
              : isNegative
              ? 'text-[#ef7979]'
              : 'text-[#9aa7b2]'

            const formattedChange = quote
              ? quote.change > 0
                ? `+${formatStockPrice(quote.change)}`
                : quote.change < 0
                ? `-${formatStockPrice(Math.abs(quote.change))}`
                : '0'
              : ''

            return (
              <div
                key={item.symbol}
                onClick={() => router.push(`/analyze/${item.symbol}`)}
                className="group relative flex flex-col justify-between border border-white/5 bg-[#10151b] p-4 transition-colors hover:border-[#384654] hover:bg-[#131920] cursor-pointer h-full min-h-[240px]"
              >
                {/* 1. Header: Ticker, Star, Company Name */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-xl font-bold tracking-tight text-[#f0f6fc] group-hover:text-[var(--cyan)] transition-colors">
                        {item.symbol}
                      </div>
                      <div className="font-mono text-[11px] text-[#71808e] truncate mt-0.5">
                        {item.name}
                      </div>
                    </div>

                    {/* Star / Watchlist Button */}
                    <button
                      type="button"
                      onClick={(e) => handleToggleWatchlist(e, item.symbol)}
                      className="p-1 text-[#54626e] hover:text-[var(--cyan)] transition-colors shrink-0"
                      title={isSaved ? 'Hapus dari watchlist' : 'Tambah ke watchlist'}
                      aria-label={`Watchlist ${item.symbol}`}
                    >
                      <Star
                        size={15}
                        className={isSaved ? 'fill-[var(--cyan)] text-[var(--cyan)]' : 'text-[#54626e]'}
                      />
                    </button>
                  </div>

                  {/* 2. Metric Badges: WR, Potensi, Drawdown */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                    {/* WR Badge (teal/cyan) */}
                    <span className="inline-flex items-center gap-1 border border-emerald-950/70 bg-emerald-950/30 text-emerald-400 px-2 py-0.5 rounded-full">
                      <Sparkles size={10} className="shrink-0" />
                      <span>{formatWrBadge(item.wr_event)}</span>
                    </span>

                    {/* Potensi Badge (amber/yellow) */}
                    <span className="inline-flex items-center gap-1 border border-amber-950/70 bg-amber-950/30 text-amber-400 px-2 py-0.5 rounded-full">
                      <TrendingUp size={10} className="shrink-0" />
                      <span>{formatPotentialBadge(item.potential)}</span>
                    </span>

                    {/* Drawdown Badge (red/pink) */}
                    <span className="inline-flex items-center gap-1 border border-red-950/70 bg-red-950/30 text-[#ef7979] px-2 py-0.5 rounded-full">
                      <ShieldAlert size={10} className="shrink-0" />
                      <span>{formatDrawdownBadge(item.drawdown)}</span>
                    </span>
                  </div>

                  {/* 3. Category / Signal Block */}
                  <div className={`mt-3 border p-2.5 rounded-xs ${theme.borderColor}`}>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold">
                      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${theme.dotColor}`} />
                      <span className={theme.textColor}>{cleanCategory}</span>
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-[#788896] leading-relaxed">
                      {theme.description}
                    </p>
                  </div>

                  {/* 4. Note Tagline */}
                  {item.note && (
                    <div className="mt-2 border border-white/5 bg-[#0a0e14] px-2 py-1 font-mono text-[10px] text-[#71818f] italic truncate">
                      {item.note}
                    </div>
                  )}
                </div>

                {/* 5. Bottom Price Row */}
                <div className="mt-4 border-t border-white/5 pt-2.5 flex items-center justify-between font-mono text-xs">
                  {quote ? (
                    <div className="flex items-baseline gap-1.5 min-w-0 truncate">
                      <span className="font-semibold text-[#f0f6fc]">
                        {formatStockPrice(quote.last_price)}
                      </span>
                      <span className={`text-[11px] font-medium ${changeColor} truncate`}>
                        {formattedChange} ({formatStockPercent(quote.change_pct)})
                      </span>
                    </div>
                  ) : (
                    <span className="text-[11px] text-[#55636f]">—</span>
                  )}

                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !hasError && signals.length === 0 && (
        <div className="mt-4 p-4 text-center border border-white/5 bg-[#10151b]">
          <p className="font-mono text-xs text-[#71808e]">
            Belum ada sinyal screener untuk sesi ini.
          </p>
        </div>
      )}
    </section>
  )
}
