'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, ArrowRight, CornerDownLeft, Loader2 } from 'lucide-react'
import { searchStocksApi, StockSearchResultItem } from '@/lib/signal-api'

export function QuickStockSearch() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<StockSearchResultItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const quickPills = ['BBCA', 'BBRI', 'BMRI', 'TLKM', 'ASII']

  // Debounce 300ms for API search
  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed || trimmed.length < 2) {
      setResults([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    const timer = setTimeout(async () => {
      try {
        const data = await searchStocksApi(trimmed)
        setResults(data)
      } catch {
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const target = query.trim().toUpperCase()
    if (target) {
      router.push(`/analyze/${target}`)
      setIsOpen(false)
    }
  }

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-6" ref={containerRef}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[var(--line)] pb-4">
        <div>
          <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)]">
            PENCARIAN
          </span>
          <h2 className="mt-0.5 font-mono text-lg font-medium text-[#f0f6fc]">
            Analisis saham
          </h2>
        </div>
        <span className="font-mono text-xs text-[#62717e]">
          Cari berdasarkan kode saham atau nama perusahaan
        </span>
      </div>

      <div className="mt-4">
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative flex items-center border border-[var(--line)] bg-[#10151b] focus-within:border-[var(--cyan)] transition-colors">
            {isLoading ? (
              <Loader2 size={16} className="ml-3 animate-spin text-[var(--cyan)]" />
            ) : (
              <Search size={16} className="ml-3 text-[#5f6f7d]" />
            )}
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setIsOpen(true)
              }}
              onFocus={() => setIsOpen(true)}
              placeholder="Cari berdasarkan kode saham atau nama perusahaan (contoh: BBCA, BBRI, BMRI)..."
              className="w-full bg-transparent px-3 py-3 font-mono text-xs text-[#e7edf2] placeholder-[#576572] outline-none"
            />
            <button
              type="submit"
              className="hidden sm:flex items-center gap-1 mr-2 border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#97a5b1] hover:border-[var(--cyan)] hover:text-[var(--cyan)] transition-colors"
            >
              Analisis <CornerDownLeft size={11} />
            </button>
          </div>

          {/* Autocomplete Dropdown */}
          {isOpen && query.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-full mt-1 z-30 border border-[var(--line)] bg-[#0e131a] shadow-2xl">
              <div className="px-3 py-1.5 font-mono text-[9px] text-[#55636f] border-b border-white/5 flex justify-between items-center">
                <span>HASIL PENCARIAN SAHAM IDX</span>
                {isLoading && <span className="text-[var(--cyan)]">Mencari...</span>}
              </div>
              {results.length > 0 ? (
                results.map((stock) => (
                  <button
                    key={stock.symbol}
                    type="button"
                    onClick={() => {
                      router.push(`/analyze/${stock.symbol}`)
                      setIsOpen(false)
                    }}
                    className="flex w-full items-center justify-between px-3 py-2 text-left font-mono text-xs transition-colors hover:bg-white/5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-[var(--cyan)]">
                        {stock.symbol}
                      </span>
                      <span className="text-[11px] text-[#788794] truncate max-w-[280px]">
                        {stock.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[#5e6e7d]">
                      <span>{stock.market || 'IDX'}</span>
                      <ArrowRight size={12} className="text-[#51606d]" />
                    </div>
                  </button>
                ))
              ) : !isLoading ? (
                <div className="p-3 text-center font-mono text-xs text-[#70808e]">
                  Tidak ada saham yang ditemukan untuk &quot;{query}&quot;
                </div>
              ) : null}
            </div>
          )}
        </form>

        {/* Quick Suggestion Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] text-[#606f7d]">Pilihan cepat:</span>
          {quickPills.map((ticker) => (
            <Link
              key={ticker}
              href={`/analyze/${ticker}`}
              className="border border-white/10 bg-[#10151b] px-2.5 py-1 font-mono text-xs text-[#8e9ca8] hover:border-[var(--cyan)] hover:text-[var(--cyan)] transition-colors"
            >
              {ticker}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
