'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Search, LayoutDashboard, ExternalLink, ArrowRight, BookOpen, Loader2 } from 'lucide-react'
import { searchStocksApi, StockSearchResultItem } from '@/lib/signal-api'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  onOpenMethodology: () => void
}

const DEFAULT_SUGGESTIONS: StockSearchResultItem[] = [
  { symbol: 'BBCA', name: 'Bank Central Asia Tbk.', market: 'IDX' },
  { symbol: 'BBRI', name: 'Bank Rakyat Indonesia (Persero) Tbk.', market: 'IDX' },
  { symbol: 'BMRI', name: 'Bank Mandiri (Persero) Tbk.', market: 'IDX' },
  { symbol: 'TLKM', name: 'Telkom Indonesia (Persero) Tbk.', market: 'IDX' },
  { symbol: 'ASII', name: 'Astra International Tbk.', market: 'IDX' },
]

export function CommandPalette({
  isOpen,
  onClose,
  onOpenMethodology,
}: CommandPaletteProps) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<StockSearchResultItem[]>(DEFAULT_SUGGESTIONS)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setResults(DEFAULT_SUGGESTIONS)
      setSelectedIndex(0)
      setTimeout(() => {
        inputRef.current?.focus()
      }, 50)
    }
  }, [isOpen])

  // Debounced search using real Raytech Signal API
  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed || trimmed.length < 2) {
      setResults(DEFAULT_SUGGESTIONS)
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

  const quickActions = [
    {
      id: 'overview',
      label: 'Buka ringkasan',
      icon: LayoutDashboard,
      action: () => {
        router.push('/app')
        onClose()
      },
      tag: 'HALAMAN',
    },
    {
      id: 'methodology',
      label: 'Lihat metodologi',
      icon: BookOpen,
      action: () => {
        onClose()
        onOpenMethodology()
      },
      tag: 'METODOLOGI',
    },
    {
      id: 'raytech',
      label: 'Kembali ke Raytech',
      icon: ExternalLink,
      action: () => {
        window.open('https://raytech.cloud', '_blank')
        onClose()
      },
      tag: 'EKSTERNAL',
    },
  ]

  const totalItems = results.length + (query.trim() ? 0 : quickActions.length)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return

      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, totalItems))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev - 1 + totalItems) % Math.max(1, totalItems))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (selectedIndex < results.length) {
          const selectedStock = results[selectedIndex]
          if (selectedStock) {
            router.push(`/analyze/${selectedStock.symbol}`)
            onClose()
          }
        } else {
          const actionIndex = selectedIndex - results.length
          const action = quickActions[actionIndex]
          if (action) {
            action.action()
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, selectedIndex, totalItems, results, quickActions, router, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 p-4 pt-20 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl border border-[var(--line)] bg-[#0d1117] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-[var(--line)] px-3.5 py-3">
          {isLoading ? (
            <Loader2 size={15} className="animate-spin text-[var(--cyan)]" />
          ) : (
            <Search size={15} className="text-[#697885]" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Ketik kode saham, nama perusahaan, atau perintah..."
            className="ml-3 flex-1 bg-transparent font-mono text-xs text-[#e7edf2] placeholder-[#57646f] outline-none"
          />
          <span className="font-mono text-[10px] text-[#55636f]">ESC untuk menutup</span>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2">
          {results.length > 0 && (
            <div className="mb-2">
              <div className="px-2 py-1 font-mono text-[9px] tracking-wider text-[#5b6873]">
                {query.trim().length >= 2 ? 'HASIL PENCARIAN SAHAM' : 'PILIHAN UTAMA / IDX'}
              </div>
              {results.map((stock, idx) => {
                const isSelected = selectedIndex === idx
                return (
                  <button
                    key={stock.symbol}
                    onClick={() => {
                      router.push(`/analyze/${stock.symbol}`)
                      onClose()
                    }}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left font-mono text-xs transition-colors ${
                      isSelected
                        ? 'border border-[var(--cyan)]/40 bg-[var(--cyan)]/10 text-[#ffffff]'
                        : 'border border-transparent text-[#97a5b0] hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-[var(--cyan)]">
                        {stock.symbol}
                      </span>
                      <span className="text-[11px] text-[#73828d] truncate max-w-[280px]">
                        {stock.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[#697987]">
                      <span>{stock.market || 'IDX'}</span>
                      <ArrowRight size={12} className="text-[#51606d]" />
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {!query.trim() && (
            <div>
              <div className="px-2 py-1 font-mono text-[9px] tracking-wider text-[#5b6873]">
                AKSI CEPAT
              </div>
              {quickActions.map((action, actionIdx) => {
                const itemIndex = results.length + actionIdx
                const isSelected = selectedIndex === itemIndex
                const Icon = action.icon
                return (
                  <button
                    key={action.id}
                    onClick={action.action}
                    onMouseEnter={() => setSelectedIndex(itemIndex)}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left font-mono text-xs transition-colors ${
                      isSelected
                        ? 'border border-[var(--cyan)]/40 bg-[var(--cyan)]/10 text-white'
                        : 'border border-transparent text-[#97a5b0] hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon size={13} className="text-[#677784]" />
                      <span>{action.label}</span>
                    </div>
                    <span className="border border-white/10 px-1.5 py-0.5 text-[9px] text-[#5e6d7a]">
                      {action.tag}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {results.length === 0 && !isLoading && query.trim().length >= 2 && (
            <div className="py-8 text-center">
              <p className="font-mono text-xs text-[#72818d]">
                Tidak ada saham yang cocok untuk &quot;{query}&quot;.
              </p>
              <p className="mt-1 font-mono text-[10px] text-[#525f6b]">
                Coba cari BBCA, BBRI, BMRI, TLKM, atau ASII
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--line)] bg-[#090c10] px-3.5 py-2 font-mono text-[10px] text-[#586672]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigasi</span>
            <span>↵ Pilih</span>
          </div>
          <span>RAYTECH / SIGNAL</span>
        </div>
      </div>
    </div>
  )
}
