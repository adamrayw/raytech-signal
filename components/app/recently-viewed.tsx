'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Clock, ArrowRight, History } from 'lucide-react'
import { getRecentlyViewedStocks, RecentStockItem } from '@/lib/recent-stocks'

export function RecentlyViewed() {
  const [items, setItems] = useState<RecentStockItem[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    setItems(getRecentlyViewedStocks())
    setIsLoaded(true)
  }, [])

  const formatRelativeTime = (timestamp: number) => {
    const diffMs = Date.now() - timestamp
    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMinutes < 1) return 'Baru saja'
    if (diffMinutes < 60) return `${diffMinutes} menit lalu`
    if (diffHours < 24) return `${diffHours} jam lalu`
    if (diffDays === 1) return 'Kemarin'
    return `${diffDays} hari lalu`
  }

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
        <div>
          <span className="font-mono text-[10px] tracking-wider text-[#606f7d]">
            RIWAYAT LOKAL
          </span>
          <h3 className="font-mono text-sm font-medium text-[#e7edf2]">
            Terakhir dilihat
          </h3>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#697886]">
          <Clock size={12} />
          <span>PERANGKAT INI</span>
        </div>
      </div>

      {!isLoaded ? (
        <div className="py-6 text-center font-mono text-xs text-[#5f6f7d]">
          Memuat riwayat...
        </div>
      ) : items.length === 0 ? (
        <div className="py-8 text-center font-mono">
          <History size={18} className="mx-auto text-[#4d5b68] mb-2" />
          <p className="text-xs text-[#80909e]">Belum ada saham yang dilihat baru-baru ini.</p>
          <p className="mt-1 text-[11px] text-[#55636f]">
            Saham yang kamu buka akan otomatis tercatat di sini untuk akses cepat.
          </p>
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[var(--line)] text-[10px] text-[#5d6c79]">
                <th className="py-2 pr-4 font-normal">KODE / NAMA</th>
                <th className="py-2 px-4 font-normal text-right">WAKTU DIBUKA</th>
                <th className="py-2 pl-4 font-normal text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((item) => (
                <tr
                  key={item.symbol}
                  className="transition-colors hover:bg-white/5 group"
                >
                  <td className="py-2.5 pr-4">
                    <Link
                      href={`/analyze/${item.symbol}`}
                      className="flex items-center gap-2 group-hover:text-[var(--cyan)]"
                    >
                      <span className="font-semibold text-[#f0f6fc]">
                        {item.symbol}
                      </span>
                      <span className="text-[11px] text-[#6e7e8c] truncate max-w-[280px]">
                        {item.name}
                      </span>
                    </Link>
                  </td>
                  <td className="py-2.5 px-4 text-right text-[11px] text-[#677785]">
                    {formatRelativeTime(item.timestamp)}
                  </td>
                  <td className="py-2.5 pl-4 text-right">
                    <Link
                      href={`/analyze/${item.symbol}`}
                      className="inline-flex items-center gap-1 text-[11px] text-[#697987] hover:text-[var(--cyan)]"
                    >
                      Buka analisis <ArrowRight size={11} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
