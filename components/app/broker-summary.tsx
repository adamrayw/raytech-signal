'use client'

import { useState } from 'react'
import {
  BrokerSummaryResponse,
  BrokerDetailItem,
  formatTransactionValue,
  formatStockPrice,
  formatStockDecimal,
  formatLot,
  formatIndonesianDate,
} from '@/lib/signal-api'
import {
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  ShieldAlert,
  ShieldCheck,
  Building2,
  Users,
  Layers,
  Info,
} from 'lucide-react'

interface BrokerSummaryProps {
  data: BrokerSummaryResponse | null
  isLoading?: boolean
}

export function BrokerSummary({ data, isLoading = false }: BrokerSummaryProps) {
  const [displayCount, setDisplayCount] = useState<5 | 10>(5)
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'F' | 'D'>('ALL')

  if (isLoading || !data) {
    return (
      <div className="border border-[var(--line)] bg-[#0d1117] p-5 animate-pulse">
        <div className="h-4 w-40 bg-[#1b222c] rounded mb-3" />
        <div className="h-20 bg-[#161c24] rounded mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-48 bg-[#161c24] rounded" />
          <div className="h-48 bg-[#161c24] rounded" />
        </div>
      </div>
    )
  }

  const {
    status,
    summary_label,
    buyer_percentage,
    seller_percentage,
    top1_concentration,
    top3_concentration,
    top5_concentration,
    net_bandar_value,
    net_bandar_volume,
    foreign_net_value,
    domestic_net_value,
    total_value,
    top_buyers,
    top_sellers,
    date,
  } = data

  const isAccumulation = status.includes('ACCUMULATION')
  const isDistribution = status.includes('DISTRIBUTION')
  const isBig = status.startsWith('BIG')

  const filterBrokers = (brokers: BrokerDetailItem[]) => {
    let filtered = brokers
    if (typeFilter !== 'ALL') {
      filtered = filtered.filter((b) => b.type === typeFilter)
    }
    return filtered.slice(0, displayCount)
  }

  const filteredBuyers = filterBrokers(top_buyers)
  const filteredSellers = filterBrokers(top_sellers)

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)] uppercase">
              BANDARMOLOGI / BROKER SUMMARY
            </span>
            <span className="text-[#3c4852] font-mono text-xs">•</span>
            <span className="font-mono text-[10px] text-[#6d7c8a]">
              {formatIndonesianDate(date)}
            </span>
          </div>
          <h3 className="font-mono text-sm font-semibold text-[#f0f6fc] mt-1 flex items-center gap-2">
            Peta Akumulasi & Distribusi Bandar ({data.symbol})
          </h3>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 font-mono text-xs font-semibold tracking-wide border rounded-sm ${
              isAccumulation
                ? isBig
                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                  : 'bg-emerald-950/20 text-emerald-400 border-emerald-500/30'
                : isDistribution
                ? isBig
                  ? 'bg-rose-950/40 text-rose-300 border-rose-500/40 shadow-[0_0_12px_rgba(244,63,94,0.2)]'
                  : 'bg-rose-950/20 text-rose-400 border-rose-500/30'
                : 'bg-[#161c24] text-[#9aa7b2] border-[#293542]'
            }`}
          >
            {isAccumulation ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : isDistribution ? (
              <TrendingDown className="w-3.5 h-3.5" />
            ) : (
              <ArrowRightLeft className="w-3.5 h-3.5" />
            )}
            <span>{status}</span>
          </div>
        </div>
      </div>

      {/* Summary Headline & Pressure Meter */}
      <div className="mt-4 p-3.5 bg-[#10151b] border border-[var(--line)]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="font-mono text-xs text-[#a2b0be] font-medium">
              Diagnosa Sinyal Bandar:
            </div>
            <div className="font-mono text-sm font-semibold text-[#f0f6fc] mt-0.5">
              {summary_label}
            </div>
          </div>

          {/* Quick Ratio Pills */}
          <div className="flex items-center gap-3 text-xs font-mono">
            <div className="flex items-center gap-1.5 bg-[#161d26] px-2.5 py-1 border border-[var(--line)]">
              <Building2 className="w-3.5 h-3.5 text-[var(--cyan)]" />
              <span className="text-[#8b98a5]">Net Bandar:</span>
              <span
                className={`font-semibold ${
                  net_bandar_value >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {net_bandar_value >= 0 ? '+' : ''}
                {formatTransactionValue(net_bandar_value)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-[#161d26] px-2.5 py-1 border border-[var(--line)]">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[#8b98a5]">Top 3 Konsentrasi:</span>
              <span className="font-semibold text-amber-300">
                {top3_concentration}%
              </span>
            </div>
          </div>
        </div>

        {/* Visual Buyer vs Seller Dominance Bar */}
        <div className="mt-3.5">
          <div className="flex justify-between font-mono text-[11px] mb-1.5">
            <span className="text-emerald-400 font-medium">
              BUYER POWER: {buyer_percentage}%
            </span>
            <span className="text-rose-400 font-medium">
              SELLER POWER: {seller_percentage}%
            </span>
          </div>
          <div className="h-2 w-full bg-[#1c2430] flex overflow-hidden rounded-full">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${buyer_percentage}%` }}
            />
            <div
              className="bg-rose-500 h-full transition-all duration-500"
              style={{ width: `${seller_percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Grid Key Stats */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
        <div className="bg-[#10151b] border border-[var(--line)] p-2.5">
          <div className="text-[10px] text-[#6d7c8a] uppercase">Net Volume Bandar</div>
          <div
            className={`text-sm font-semibold mt-0.5 ${
              net_bandar_volume >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {net_bandar_volume >= 0 ? '+' : ''}
            {formatLot(net_bandar_volume)}
          </div>
        </div>

        <div className="bg-[#10151b] border border-[var(--line)] p-2.5">
          <div className="text-[10px] text-[#6d7c8a] uppercase">Top 1 Dominasi</div>
          <div className="text-sm font-semibold text-[#f0f6fc] mt-0.5">
            {top1_concentration}% <span className="text-[10px] text-[#6d7c8a]">({top_buyers[0]?.code})</span>
          </div>
        </div>

        <div className="bg-[#10151b] border border-[var(--line)] p-2.5">
          <div className="text-[10px] text-[#6d7c8a] uppercase">Top 5 Dominasi</div>
          <div className="text-sm font-semibold text-[#f0f6fc] mt-0.5">
            {top5_concentration}%
          </div>
        </div>

        <div className="bg-[#10151b] border border-[var(--line)] p-2.5">
          <div className="text-[10px] text-[#6d7c8a] uppercase">Net Flow Asing vs Lokal</div>
          <div className="text-sm font-semibold text-[var(--cyan)] mt-0.5">
            {foreign_net_value >= 0 ? 'Asing Net Buy' : 'Asing Net Sell'}
          </div>
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--line)]">
        <div className="flex items-center gap-1">
          <span className="font-mono text-[10px] text-[#6d7c8a] mr-1">Tampilkan:</span>
          <button
            onClick={() => setDisplayCount(5)}
            className={`px-2 py-0.5 font-mono text-[10px] border transition-colors ${
              displayCount === 5
                ? 'bg-[var(--cyan)]/20 text-[var(--cyan)] border-[var(--cyan)]/50'
                : 'text-[#8292a2] border-[var(--line)] hover:bg-[#161c24]'
            }`}
          >
            Top 5
          </button>
          <button
            onClick={() => setDisplayCount(10)}
            className={`px-2 py-0.5 font-mono text-[10px] border transition-colors ${
              displayCount === 10
                ? 'bg-[var(--cyan)]/20 text-[var(--cyan)] border-[var(--cyan)]/50'
                : 'text-[#8292a2] border-[var(--line)] hover:bg-[#161c24]'
            }`}
          >
            Top 10
          </button>
        </div>

        <div className="flex items-center gap-1">
          <span className="font-mono text-[10px] text-[#6d7c8a] mr-1">Filter Broker:</span>
          {(['ALL', 'F', 'D'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setTypeFilter(filter)}
              className={`px-2 py-0.5 font-mono text-[10px] border transition-colors ${
                typeFilter === filter
                  ? 'bg-[#212c3b] text-[#f0f6fc] border-[#38495c]'
                  : 'text-[#8292a2] border-[var(--line)] hover:bg-[#161c24]'
              }`}
            >
              {filter === 'ALL' ? 'Semua' : filter === 'F' ? 'Asing (F)' : 'Domestik (D)'}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Column Buyer vs Seller Table */}
      <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-3 font-mono">
        {/* Top Buyers */}
        <div className="border border-[var(--line)] bg-[#10151b] overflow-hidden">
          <div className="bg-[#121b24] px-3 py-2 border-b border-[var(--line)] flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              TOP BUYERS (PEMBELI)
            </span>
            <span className="text-[10px] text-[#6d7c8a]">
              Total: {formatTransactionValue(top_buyers.reduce((acc: number, b: BrokerDetailItem) => acc + b.value, 0))}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0e141a] text-[10px] text-[#6d7c8a] uppercase border-b border-[var(--line)]">
                <tr>
                  <th className="py-1.5 px-3">#</th>
                  <th className="py-1.5 px-2">Broker</th>
                  <th className="py-1.5 px-2 text-right">Volume</th>
                  <th className="py-1.5 px-2 text-right">Nilai</th>
                  <th className="py-1.5 px-3 text-right">Avg Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {filteredBuyers.map((broker, idx) => (
                  <tr
                    key={broker.code}
                    className="hover:bg-[#161f2a] transition-colors"
                  >
                    <td className="py-2 px-3 text-[#586877] text-[11px]">{idx + 1}</td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#f0f6fc]">{broker.code}</span>
                        <span
                          className={`text-[9px] px-1 py-0.2 rounded font-semibold ${
                            broker.type === 'F'
                              ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/40'
                              : 'bg-[#1f2833] text-[#8696a6]'
                          }`}
                        >
                          {broker.type}
                        </span>
                      </div>
                      <div className="text-[9px] text-[#5e7080] truncate max-w-[110px]">
                        {broker.name}
                      </div>
                    </td>
                    <td className="py-2 px-2 text-right text-emerald-400 font-medium">
                      {formatLot(broker.lot)}
                    </td>
                    <td className="py-2 px-2 text-right text-[#dbe5ee]">
                      {formatTransactionValue(broker.value)}
                    </td>
                    <td className="py-2 px-3 text-right text-[#a2b0be]">
                      Rp{formatStockPrice(broker.avg_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Sellers */}
        <div className="border border-[var(--line)] bg-[#10151b] overflow-hidden">
          <div className="bg-[#1e1418] px-3 py-2 border-b border-[var(--line)] flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" />
              TOP SELLERS (PENJUAL)
            </span>
            <span className="text-[10px] text-[#6d7c8a]">
              Total: {formatTransactionValue(top_sellers.reduce((acc: number, s: BrokerDetailItem) => acc + s.value, 0))}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0e141a] text-[10px] text-[#6d7c8a] uppercase border-b border-[var(--line)]">
                <tr>
                  <th className="py-1.5 px-3">#</th>
                  <th className="py-1.5 px-2">Broker</th>
                  <th className="py-1.5 px-2 text-right">Volume</th>
                  <th className="py-1.5 px-2 text-right">Nilai</th>
                  <th className="py-1.5 px-3 text-right">Avg Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {filteredSellers.map((broker, idx) => (
                  <tr
                    key={broker.code}
                    className="hover:bg-[#22171c] transition-colors"
                  >
                    <td className="py-2 px-3 text-[#586877] text-[11px]">{idx + 1}</td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#f0f6fc]">{broker.code}</span>
                        <span
                          className={`text-[9px] px-1 py-0.2 rounded font-semibold ${
                            broker.type === 'F'
                              ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/40'
                              : 'bg-[#1f2833] text-[#8696a6]'
                          }`}
                        >
                          {broker.type}
                        </span>
                      </div>
                      <div className="text-[9px] text-[#5e7080] truncate max-w-[110px]">
                        {broker.name}
                      </div>
                    </td>
                    <td className="py-2 px-2 text-right text-rose-400 font-medium">
                      {formatLot(broker.lot)}
                    </td>
                    <td className="py-2 px-2 text-right text-[#dbe5ee]">
                      {formatTransactionValue(broker.value)}
                    </td>
                    <td className="py-2 px-3 text-right text-[#a2b0be]">
                      Rp{formatStockPrice(broker.avg_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
