'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  getMarketMoversApi,
  getMarketQuotesApi,
  searchStocksApi,
  formatStockPrice,
  formatStockPercent,
  formatTransactionValue,
  type MarketMoversResponse,
  type MarketQuotesResponse,
  type StockSearchResultItem,
  type MarketMoverItem,
  type MarketQuoteItem,
} from '@/lib/signal-api'
import { AppShell } from '@/components/app/app-shell'
import {
  Search,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Activity,
  AlertCircle,
  X,
} from 'lucide-react'

export default function MarketPage() {
  const router = useRouter()

  // 1. Market Watch State
  const [quotesData, setQuotesData] = useState<MarketQuotesResponse | null>(null)
  const [loadingQuotes, setLoadingQuotes] = useState<boolean>(true)
  const [quotesError, setQuotesError] = useState<boolean>(false)

  // 2. Market Movers State
  const [moversData, setMoversData] = useState<MarketMoversResponse | null>(null)
  const [loadingMovers, setLoadingMovers] = useState<boolean>(true)
  const [moversError, setMoversError] = useState<boolean>(false)

  // 3. Search State
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [searchResults, setSearchResults] = useState<StockSearchResultItem[]>([])
  const [isSearching, setIsSearching] = useState<boolean>(false)
  const [searchFocused, setSearchFocused] = useState<boolean>(false)
  const searchContainerRef = useRef<HTMLDivElement>(null)

  // 4. Global Refresh State
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false)

  // Fetch Market Quotes
  const loadQuotes = useCallback(async () => {
    setLoadingQuotes(true)
    setQuotesError(false)
    try {
      const data = await getMarketQuotesApi()
      setQuotesData(data)
    } catch (err) {
      console.warn('Gagal memuat market quotes:', err)
      setQuotesError(true)
    } finally {
      setLoadingQuotes(false)
    }
  }, [])

  // Fetch Market Movers
  const loadMovers = useCallback(async () => {
    setLoadingMovers(true)
    setMoversError(false)
    try {
      const data = await getMarketMoversApi()
      setMoversData(data)
    } catch (err) {
      console.warn('Gagal memuat market movers:', err)
      setMoversError(true)
    } finally {
      setLoadingMovers(false)
    }
  }, [])

  // Manual refresh all
  const handleRefreshAll = async () => {
    setIsRefreshing(true)
    await Promise.all([loadQuotes(), loadMovers()])
    setIsRefreshing(false)
  }

  // Initial load once on mount
  useEffect(() => {
    loadQuotes()
    loadMovers()
  }, [loadQuotes, loadMovers])

  // Debounced Search (250-350ms)
  useEffect(() => {
    const trimmed = searchQuery.trim()
    if (!trimmed || trimmed.length < 2) {
      setSearchResults([])
      setIsSearching(false)
      return
    }

    setIsSearching(true)
    const timer = setTimeout(async () => {
      try {
        const results = await searchStocksApi(trimmed)
        setSearchResults(results)
      } catch {
        setSearchResults([])
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Click outside search results to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Market status from quotes response
  const marketInfo = quotesData?.market
  const isMarketOpen = marketInfo?.status?.toLowerCase() === 'open'
  const marketLabel = marketInfo?.label || (isMarketOpen ? 'Pasar buka' : 'Market tutup')

  return (
    <AppShell
      breadcrumb={['Signal', 'Pasar']}
      marketStatus={
        marketInfo
          ? {
              isOpen: isMarketOpen,
              label: marketLabel,
            }
          : undefined
      }
    >
      <div className="space-y-6">
        {/* 1. Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-[var(--line)] pb-4">
          <div>
            <div className="font-mono text-[10px] tracking-wider text-[var(--cyan)] uppercase">
              PASAR
            </div>
            <h1 className="mt-1 font-mono text-xl sm:text-2xl font-light tracking-tight text-[#f0f6fc]">
              Pantau pergerakan saham IDX
            </h1>
            <p className="mt-1 font-mono text-xs text-[#71808e]">
              Lihat saham yang bergerak aktif dan buka analisis lebih lanjut.
            </p>
          </div>

          <div className="flex items-center gap-2.5 font-mono text-xs">
            {/* Real Market Status from API */}
            <div
              className={`flex items-center gap-2 border px-2.5 py-1 text-[11px] ${
                isMarketOpen
                  ? 'border-emerald-950/50 bg-emerald-950/20 text-emerald-400'
                  : 'border-white/10 bg-[#0d1117] text-[#788896]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isMarketOpen ? 'bg-emerald-400 animate-pulse' : 'bg-[#526371]'
                }`}
              />
              <span className="tracking-wide">{marketLabel}</span>
            </div>

            {/* Manual Refresh Button */}
            <button
              onClick={handleRefreshAll}
              disabled={isRefreshing || loadingQuotes || loadingMovers}
              className="flex items-center gap-1.5 border border-white/10 bg-[#0d1117] px-2.5 py-1 text-[11px] text-[#8696a4] hover:text-white transition-colors disabled:opacity-50"
              title="Perbarui data pasar"
            >
              <RefreshCw
                size={11}
                className={isRefreshing ? 'animate-spin text-[var(--cyan)]' : ''}
              />
              <span className="hidden sm:inline">Perbarui</span>
            </button>
          </div>
        </div>

        {/* 2. Search Section */}
        <div ref={searchContainerRef} className="relative z-30">
          <div className="relative border border-[var(--line)] bg-[#0d1117] transition-colors focus-within:border-[var(--cyan)]/50">
            <div className="flex items-center px-3.5 py-2.5 gap-2.5">
              <Search size={14} className="text-[#596875] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                placeholder="Cari kode atau nama perusahaan..."
                className="w-full bg-transparent font-mono text-xs text-[#f0f6fc] placeholder-[#55636f] focus:outline-hidden"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('')
                    setSearchResults([])
                  }}
                  className="text-[#5b6a77] hover:text-white transition-colors"
                  aria-label="Hapus pencarian"
                >
                  <X size={13} />
                </button>
              )}
              {isSearching && (
                <RefreshCw
                  size={12}
                  className="animate-spin text-[var(--cyan)] shrink-0"
                />
              )}
            </div>
          </div>

          {/* Search Results Dropdown */}
          {searchFocused && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 border border-[var(--line)] bg-[#0d1117] shadow-2xl z-40 max-h-72 overflow-y-auto">
              <div className="px-3 py-1.5 border-b border-[var(--line)] font-mono text-[9px] text-[#55636f] tracking-wider uppercase">
                Hasil Pencarian
              </div>
              {searchResults.map((item) => (
                <div
                  key={item.symbol}
                  onClick={() => {
                    setSearchFocused(false)
                    router.push(`/analyze/${item.symbol}`)
                  }}
                  className="group flex items-center justify-between px-3.5 py-2 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-b-0 transition-colors font-mono text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-[#f0f6fc] group-hover:text-[var(--cyan)] transition-colors">
                      {item.symbol}
                    </span>
                    <span className="text-[#798895] text-[11px] truncate max-w-[240px] sm:max-w-md">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-[#52616f]">
                    <span>{item.market || 'IDX'}</span>
                    <ArrowUpRight size={11} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {searchFocused && searchQuery.trim().length >= 2 && !isSearching && searchResults.length === 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 border border-[var(--line)] bg-[#0d1117] p-3 text-center z-40">
              <span className="font-mono text-xs text-[#71808e]">
                Tidak ada saham ditemukan untuk &quot;{searchQuery}&quot;
              </span>
            </div>
          )}
        </div>

        {/* 3. Market Watch Section (Batch Quotes) */}
        <section aria-label="Market Watch" className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-b border-[var(--line)] pb-3">
            <div>
              <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)] uppercase">
                MARKET WATCH
              </span>
              <h2 className="font-mono text-sm font-medium text-[#e7edf2]">
                Saham acuan utama IDX
              </h2>
            </div>
            <p className="font-mono text-[11px] text-[#6a7985]">
              Kutipan batch real-time saham kapitalisasi besar
            </p>
          </div>

          {/* Loading Skeleton */}
          {loadingQuotes && !quotesData && (
            <div className="mt-4 space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-12 w-full animate-pulse border border-white/5 bg-[#10151b]"
                />
              ))}
            </div>
          )}

          {/* Error State */}
          {!loadingQuotes && quotesError && (
            <div className="mt-4 p-6 text-center border border-white/5 bg-[#10151b]">
              <AlertCircle size={18} className="mx-auto text-[#ef7979] mb-2" />
              <p className="font-mono text-xs text-[#f0f6fc]">
                Market Watch sedang tidak dapat dimuat.
              </p>
              <button
                onClick={loadQuotes}
                className="mt-3 border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-white hover:bg-white/10 transition-colors"
              >
                Coba lagi
              </button>
            </div>
          )}

          {/* Quotes Table */}
          {quotesData && quotesData.stocks && (
            <div className="mt-3 divide-y divide-white/5">
              {/* Desktop Header */}
              <div className="hidden md:grid md:grid-cols-12 py-2 px-2 font-mono text-[10px] text-[#55636f] uppercase tracking-wider">
                <div className="col-span-3">Kode</div>
                <div className="col-span-2 text-right">Harga</div>
                <div className="col-span-2 text-right">Perubahan</div>
                <div className="col-span-3 text-right">Nilai Transaksi</div>
                <div className="col-span-2 text-right">Frekuensi</div>
              </div>

              {Object.values(quotesData.stocks).map((stock: MarketQuoteItem) => {
                const isPositive = stock.change > 0
                const isNegative = stock.change < 0
                const changeColor = isPositive
                  ? 'text-emerald-400'
                  : isNegative
                  ? 'text-[#ef7979]'
                  : 'text-[#9aa7b2]'

                return (
                  <div
                    key={stock.code}
                    onClick={() => router.push(`/analyze/${stock.code}`)}
                    className="group py-2.5 px-2 hover:bg-white/5 cursor-pointer transition-colors"
                  >
                    {/* Desktop Row */}
                    <div className="hidden md:grid md:grid-cols-12 items-center font-mono text-xs">
                      <div className="col-span-3 flex items-center gap-2">
                        <span className="font-semibold text-[#f0f6fc] group-hover:text-[var(--cyan)] transition-colors">
                          {stock.code}
                        </span>
                        {stock.data_ts && (
                          <span className="text-[10px] text-[#52616f]">
                            {stock.data_ts}
                          </span>
                        )}
                      </div>

                      <div className="col-span-2 text-right font-medium text-[#f0f6fc]">
                        Rp{formatStockPrice(stock.last_price)}
                      </div>

                      <div className={`col-span-2 text-right font-medium ${changeColor}`}>
                        {formatStockPercent(stock.change_pct)}
                      </div>

                      <div className="col-span-3 text-right text-[#9aa7b2]">
                        {formatTransactionValue(stock.value)}
                      </div>

                      <div className="col-span-2 text-right text-[#788896]">
                        {formatStockPrice(stock.freq)}x
                      </div>
                    </div>

                    {/* Mobile Compact Row */}
                    <div className="md:hidden flex items-center justify-between font-mono text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#f0f6fc] group-hover:text-[var(--cyan)] transition-colors">
                            {stock.code}
                          </span>
                          {stock.data_ts && (
                            <span className="text-[9px] text-[#52616f]">
                              {stock.data_ts}
                            </span>
                          )}
                        </div>
                        <div className={`text-[11px] font-medium mt-0.5 ${changeColor}`}>
                          {formatStockPercent(stock.change_pct)}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-medium text-[#f0f6fc]">
                          Rp{formatStockPrice(stock.last_price)}
                        </div>
                        <div className="text-[10px] text-[#788896] mt-0.5">
                          {formatTransactionValue(stock.value)}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* 4. Movers Section: Top Gainers & Top Losers (2-column layout) */}
        <section aria-label="Penggerak pasar" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Gainers */}
          <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1 border border-emerald-950/50 bg-emerald-950/20 text-emerald-400">
                  <TrendingUp size={13} />
                </div>
                <div>
                  <span className="font-mono text-[10px] tracking-wider text-emerald-400 uppercase">
                    TOP GAINERS
                  </span>
                  <h3 className="font-mono text-xs font-medium text-[#e7edf2]">
                    Pergerakan naik tertinggi
                  </h3>
                </div>
              </div>
              <span className="font-mono text-[10px] text-[#55636f]">IDX</span>
            </div>

            {loadingMovers && !moversData && (
              <div className="mt-3 space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-10 w-full animate-pulse border border-white/5 bg-[#10151b]"
                  />
                ))}
              </div>
            )}

            {!loadingMovers && moversError && (
              <div className="mt-3 p-4 text-center border border-white/5 bg-[#10151b]">
                <p className="font-mono text-xs text-[#71808e]">
                  Data penggerak pasar sedang tidak tersedia.
                </p>
                <button
                  onClick={loadMovers}
                  className="mt-2 text-[11px] font-mono text-[var(--cyan)] hover:underline"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {moversData && moversData.gainers && (
              <div className="mt-2 divide-y divide-white/5">
                <div className="grid grid-cols-12 py-1.5 px-2 font-mono text-[9px] text-[#55636f] uppercase tracking-wider">
                  <div className="col-span-3">Kode</div>
                  <div className="col-span-3 text-right">Harga</div>
                  <div className="col-span-3 text-right">Perubahan</div>
                  <div className="col-span-3 text-right">Nilai</div>
                </div>

                {moversData.gainers.slice(0, 10).map((item: MarketMoverItem) => (
                  <div
                    key={item.code}
                    onClick={() => router.push(`/analyze/${item.code}`)}
                    className="group grid grid-cols-12 items-center py-2 px-2 hover:bg-white/5 cursor-pointer font-mono text-xs transition-colors"
                  >
                    <div className="col-span-3 font-semibold text-[#f0f6fc] group-hover:text-[var(--cyan)] transition-colors">
                      {item.code}
                    </div>
                    <div className="col-span-3 text-right text-[#d4dee6]">
                      {formatStockPrice(item.last_price)}
                    </div>
                    <div className="col-span-3 text-right font-medium text-emerald-400">
                      {formatStockPercent(item.change_pct)}
                    </div>
                    <div className="col-span-3 text-right text-[10px] text-[#71818f]">
                      {formatTransactionValue(item.value)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Losers */}
          <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1 border border-red-950/50 bg-red-950/20 text-[#ef7979]">
                  <TrendingDown size={13} />
                </div>
                <div>
                  <span className="font-mono text-[10px] tracking-wider text-[#ef7979] uppercase">
                    TOP LOSERS
                  </span>
                  <h3 className="font-mono text-xs font-medium text-[#e7edf2]">
                    Pergerakan turun terdalam
                  </h3>
                </div>
              </div>
              <span className="font-mono text-[10px] text-[#55636f]">IDX</span>
            </div>

            {loadingMovers && !moversData && (
              <div className="mt-3 space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-10 w-full animate-pulse border border-white/5 bg-[#10151b]"
                  />
                ))}
              </div>
            )}

            {!loadingMovers && moversError && (
              <div className="mt-3 p-4 text-center border border-white/5 bg-[#10151b]">
                <p className="font-mono text-xs text-[#71808e]">
                  Data penggerak pasar sedang tidak tersedia.
                </p>
                <button
                  onClick={loadMovers}
                  className="mt-2 text-[11px] font-mono text-[var(--cyan)] hover:underline"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {moversData && moversData.losers && (
              <div className="mt-2 divide-y divide-white/5">
                <div className="grid grid-cols-12 py-1.5 px-2 font-mono text-[9px] text-[#55636f] uppercase tracking-wider">
                  <div className="col-span-3">Kode</div>
                  <div className="col-span-3 text-right">Harga</div>
                  <div className="col-span-3 text-right">Perubahan</div>
                  <div className="col-span-3 text-right">Nilai</div>
                </div>

                {moversData.losers.slice(0, 10).map((item: MarketMoverItem) => (
                  <div
                    key={item.code}
                    onClick={() => router.push(`/analyze/${item.code}`)}
                    className="group grid grid-cols-12 items-center py-2 px-2 hover:bg-white/5 cursor-pointer font-mono text-xs transition-colors"
                  >
                    <div className="col-span-3 font-semibold text-[#f0f6fc] group-hover:text-[var(--cyan)] transition-colors">
                      {item.code}
                    </div>
                    <div className="col-span-3 text-right text-[#d4dee6]">
                      {formatStockPrice(item.last_price)}
                    </div>
                    <div className="col-span-3 text-right font-medium text-[#ef7979]">
                      {formatStockPercent(item.change_pct)}
                    </div>
                    <div className="col-span-3 text-right text-[10px] text-[#71818f]">
                      {formatTransactionValue(item.value)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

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
