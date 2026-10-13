'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { MOCK_SIGNAL_PICKS } from '@/lib/mock-stocks'

export function SignalPicks() {
  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-b border-[var(--line)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)]">
              ANTREAN ANALISIS
            </span>
            <span className="border border-[var(--cyan)]/20 px-1 py-0.2 font-mono text-[9px] text-[var(--cyan)]">
              BANTUAN AI
            </span>
          </div>
          <h3 className="mt-0.5 font-mono text-sm font-medium text-[#e7edf2]">
            Kondisi teknikal yang perlu diperhatikan
          </h3>
        </div>
        <p className="font-mono text-[11px] text-[#6a7985]">
          Saham dengan kondisi teknikal yang sedang menarik untuk diperhatikan.
        </p>
      </div>

      <div className="mt-4 space-y-2.5">
        {MOCK_SIGNAL_PICKS.map((item) => {
          const trendColor =
            item.trend === 'bullish'
              ? 'text-emerald-400 border-emerald-900/50 bg-emerald-950/20'
              : item.trend === 'bearish'
              ? 'text-[#ef7979] border-red-950/50 bg-red-950/20'
              : 'text-[#9aa7b2] border-white/10 bg-white/5'

          return (
            <div
              key={item.symbol}
              className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border border-white/5 bg-[#10151b] p-3.5 transition-colors hover:border-[var(--line)] hover:bg-[#121820]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center border border-white/10 bg-[#0a0e13] font-mono text-xs font-semibold text-[var(--cyan)]">
                  {item.symbol.slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="font-semibold text-[#f0f6fc]">
                      {item.symbol}
                    </span>
                    <span className="text-[11px] text-[#71808e]">
                      {item.name}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#93a1ad]">
                    Kondisi: <span className="text-[#d8e3eb]">{item.condition}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-6 font-mono text-xs">
                {/* Trend Badge */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#606f7d]">Struktur:</span>
                  <span className={`border px-1.5 py-0.5 text-[10px] capitalize ${trendColor}`}>
                    {item.trend}
                  </span>
                </div>

                {/* RSI */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#606f7d]">RSI 14:</span>
                  <span className="text-[#cbd6e0]">{item.rsi.toString().replace('.', ',')}</span>
                </div>

                {/* Price */}
                <div className="text-right">
                  <span className="text-[#e2ecf5]">
                    {item.price.toLocaleString('id-ID')}
                  </span>
                  <span
                    className={`ml-1.5 text-[11px] ${
                      item.changePercent >= 0 ? 'text-emerald-400' : 'text-[#ef7979]'
                    }`}
                  >
                    {item.changePercent >= 0 ? '+' : ''}
                    {item.changePercent.toFixed(2).replace('.', ',')}%
                  </span>
                </div>

                {/* CTA */}
                <Link
                  href={`/analyze/${item.symbol}`}
                  className="flex items-center gap-1 border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-[#a4b2be] hover:border-[var(--cyan)] hover:text-[var(--cyan)] transition-colors"
                >
                  Lihat analisis <ChevronRight size={13} />
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
