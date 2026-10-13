'use client'

import { StockDetail, formatTransactionValue, formatStockPrice, formatStockDecimal, formatLargeVolume, formatNetForeign } from '@/lib/signal-api'
import { ArrowDownRight, ArrowUpRight, ArrowRightLeft } from 'lucide-react'

interface ForeignFlowProps {
  detail: StockDetail
}

export function ForeignFlow({ detail }: ForeignFlowProps) {
  const netForeignInfo = formatNetForeign(detail.net_foreign)

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
        <div>
          <span className="font-mono text-[10px] tracking-wider text-[#637382]">
            FLOW TRANSAKSI
          </span>
          <h3 className="font-mono text-sm font-medium text-[#e7edf2]">
            Aktivitas transaksi
          </h3>
        </div>
        <span className="font-mono text-[10px] text-[#556470]">
          DATA RESMI IDX
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-0 border-t border-l border-[var(--line)]">
        {/* Nilai Transaksi */}
        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3 transition-colors hover:bg-[#121921]">
          <div className="font-mono text-[10px] tracking-wider text-[#687784] uppercase">
            Nilai Transaksi
          </div>
          <div className="mt-1 font-mono text-sm font-medium text-[#f0f6fc]">
            {formatTransactionValue(detail.value)}
          </div>
        </div>

        {/* Frekuensi */}
        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3 transition-colors hover:bg-[#121921]">
          <div className="font-mono text-[10px] tracking-wider text-[#687784] uppercase">
            Frekuensi
          </div>
          <div className="mt-1 font-mono text-sm font-medium text-[#e7edf2]">
            {formatStockPrice(detail.frequency)}x
          </div>
        </div>

        {/* Harga Rata-rata */}
        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3 transition-colors hover:bg-[#121921]">
          <div className="font-mono text-[10px] tracking-wider text-[#687784] uppercase">
            Harga Rata-rata
          </div>
          <div className="mt-1 font-mono text-sm font-medium text-[#e7edf2]">
            {formatStockDecimal(detail.average_price, 2)}
          </div>
        </div>

        {/* Foreign Buy */}
        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3 transition-colors hover:bg-[#121921]">
          <div className="font-mono text-[10px] tracking-wider text-[#687784] uppercase">
            Foreign Buy
          </div>
          <div className="mt-1 font-mono text-sm font-medium text-emerald-400">
            {formatLargeVolume(detail.foreign_buy)}
          </div>
        </div>

        {/* Foreign Sell */}
        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3 transition-colors hover:bg-[#121921]">
          <div className="font-mono text-[10px] tracking-wider text-[#687784] uppercase">
            Foreign Sell
          </div>
          <div className="mt-1 font-mono text-sm font-medium text-[#ef7979]">
            {formatLargeVolume(detail.foreign_sell)}
          </div>
        </div>

        {/* Net Foreign */}
        <div className="border-r border-b border-[var(--line)] bg-[#10151b] p-3 transition-colors hover:bg-[#121921]">
          <div className="font-mono text-[10px] tracking-wider text-[#687784] uppercase">
            Net Foreign
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span
              className={`font-mono text-sm font-semibold ${
                netForeignInfo.isPositive
                  ? 'text-emerald-400'
                  : netForeignInfo.isNeutral
                  ? 'text-[#9aa7b2]'
                  : 'text-[#ef7979]'
              }`}
            >
              {netForeignInfo.text}
            </span>
            <span className="font-mono text-[9px] text-[#697987]">
              ({netForeignInfo.label})
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
