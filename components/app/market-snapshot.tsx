'use client'

import Link from 'next/link'
import { TrendingUp, TrendingDown, Activity } from 'lucide-react'
import { MOCK_MARKET_MOVERS } from '@/lib/mock-stocks'

export function MarketSnapshot() {
  const { topMovers, weakest, mostActive } = MOCK_MARKET_MOVERS

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
        <div>
          <span className="font-mono text-[10px] tracking-wider text-[#647482]">
            METRIK PASAR
          </span>
          <h3 className="font-mono text-sm font-medium text-[#e7edf2]">
            Kondisi pasar
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-[#71808e]">
            DATA DEMO
          </span>
          <span className="font-mono text-[10px] text-[#556470]">SESI REGULER</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x divide-[var(--line)]">
        {/* Top Movers */}
        <div className="md:pr-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#788896] mb-3">
            <TrendingUp size={13} className="text-emerald-400" />
            <span>Top movers</span>
          </div>
          <div className="space-y-2">
            {topMovers.map((m) => (
              <Link
                key={m.symbol}
                href={`/analyze/${m.symbol}`}
                className="flex items-center justify-between border border-white/5 bg-[#10151b] p-2.5 font-mono text-xs transition-colors hover:border-[var(--line)] hover:bg-[#131920]"
              >
                <div>
                  <div className="font-semibold text-[#f0f6fc]">{m.symbol}</div>
                  <div className="text-[10px] text-[#697986] truncate max-w-[130px]">
                    {m.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-medium text-emerald-400">
                    +{m.changePercent.toFixed(2).replace('.', ',')}%
                  </div>
                  <div className="text-[10px] text-[#70808e]">
                    {m.price.toLocaleString('id-ID')}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Weakest */}
        <div className="pt-4 md:pt-0 md:px-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#788896] mb-3">
            <TrendingDown size={13} className="text-[#ef7979]" />
            <span>Paling lemah</span>
          </div>
          <div className="space-y-2">
            {weakest.map((m) => (
              <Link
                key={m.symbol}
                href={`/analyze/${m.symbol}`}
                className="flex items-center justify-between border border-white/5 bg-[#10151b] p-2.5 font-mono text-xs transition-colors hover:border-[var(--line)] hover:bg-[#131920]"
              >
                <div>
                  <div className="font-semibold text-[#f0f6fc]">{m.symbol}</div>
                  <div className="text-[10px] text-[#697986] truncate max-w-[130px]">
                    {m.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-medium text-[#ef7979]">
                    {m.changePercent.toFixed(2).replace('.', ',')}%
                  </div>
                  <div className="text-[10px] text-[#70808e]">
                    {m.price.toLocaleString('id-ID')}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Most Active */}
        <div className="pt-4 md:pt-0 md:pl-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#788896] mb-3">
            <Activity size={13} className="text-[var(--cyan)]" />
            <span>Paling aktif</span>
          </div>
          <div className="space-y-2">
            {mostActive.map((m) => (
              <Link
                key={m.symbol}
                href={`/analyze/${m.symbol}`}
                className="flex items-center justify-between border border-white/5 bg-[#10151b] p-2.5 font-mono text-xs transition-colors hover:border-[var(--line)] hover:bg-[#131920]"
              >
                <div>
                  <div className="font-semibold text-[#f0f6fc]">{m.symbol}</div>
                  <div className="text-[10px] text-[#697986] truncate max-w-[130px]">
                    {m.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-mono text-[var(--cyan)]">
                    Vol {m.volumeMultiplier?.toString().replace('.', ',')}x rata-rata
                  </div>
                  <div className="text-[10px] text-[#70808e]">
                    {m.price.toLocaleString('id-ID')}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
