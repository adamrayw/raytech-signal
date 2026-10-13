'use client'

import { MOCK_MARKET_OVERVIEW } from '@/lib/mock-stocks'

export function MarketOverviewStrip() {
  const { marketStatus, lastUpdated } = MOCK_MARKET_OVERVIEW

  return (
    <div className="relative border border-[var(--line)] bg-[#0d1117] p-3 sm:p-4">
      {/* Header row with subtle data demo label */}
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-2 text-[10px] font-mono text-[#61707d]">
        <div className="flex items-center gap-2">
          <span className="text-[var(--cyan)]">DATA PASAR</span>
          <span className="text-[#3c4852]">/</span>
          <span>BURSA EFEK INDONESIA (IDX)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="border border-white/10 bg-white/5 px-1.5 py-0.5 text-[9px] tracking-wider text-[#8b99a6]">
            DATA DEMO
          </span>
          <span className="hidden sm:inline text-[#55636f]">·</span>
          <span className="hidden sm:inline">BUKAN DATA REAL-TIME</span>
        </div>
      </div>

      {/* Horizontal Strip */}
      <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6 divide-y sm:divide-y-0 sm:divide-x divide-[var(--line)]">
        {/* IHSG */}
        <div className="pt-2 sm:pt-0 sm:pr-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-[#71808e]">
            <span>IHSG</span>
            <span className="text-emerald-400 font-semibold">+0,62%</span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-xl sm:text-2xl font-light text-[#f0f6fc]">
              7.245,61
            </span>
            <span className="font-mono text-[11px] text-[#748493]">+44,60</span>
          </div>
        </div>

        {/* USD / IDR */}
        <div className="pt-2 sm:pt-0 sm:px-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-[#71808e]">
            <span>USD / IDR</span>
            <span className="text-[#ef7979] font-semibold">-0,12%</span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-xl sm:text-2xl font-light text-[#f0f6fc]">
              15.620
            </span>
            <span className="font-mono text-[11px] text-[#748493]">-18,50</span>
          </div>
        </div>

        {/* Status Pasar */}
        <div className="pt-2 sm:pt-0 sm:px-4">
          <div className="font-mono text-[10px] text-[#71808e]">STATUS PASAR</div>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
            <span className="font-mono text-sm tracking-wide text-emerald-400 font-medium">
              Pasar buka
            </span>
            <span className="font-mono text-[10px] text-[#5c6b77]">
              (SESI REGULER)
            </span>
          </div>
        </div>

        {/* Terakhir Diperbarui */}
        <div className="pt-2 sm:pt-0 sm:pl-4">
          <div className="font-mono text-[10px] text-[#71808e]">TERAKHIR DIPERBARUI</div>
          <div className="mt-1 font-mono text-base text-[#cad5df]">
            {lastUpdated}
          </div>
          <div className="font-mono text-[10px] text-[#5c6b77]">
            Waktu Indonesia Barat (WIB)
          </div>
        </div>
      </div>
    </div>
  )
}
