'use client'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import {
  StockBrokerSummaryResponse,
  StockBrokerAccumulationResponse,
  BrokerSummaryItem,
  BrokerAccumulationSeriesItem,
  getStockBrokerSummaryApi,
  getStockBrokerAccumulationApi,
  formatBrokerRupiah,
  formatAveragePrice,
  formatFrequency,
  formatLargeVolume,
  formatIndonesianDate,
} from '@/lib/signal-api'
import { AlertCircle, RefreshCw } from 'lucide-react'

interface BandarmologiSectionProps {
  symbol: string
}

type TabType = 'summary' | 'historical'
type RangeType = '1B' | '3B' | 'Semua'
type FilterType = 'all' | 'buy' | 'sell'

const BROKER_COLORS = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f43f5e']

export function BandarmologiSection({ symbol }: BandarmologiSectionProps) {
  const [activeTab, setActiveTab] = useState<TabType>('summary')

  // Tab 1: Broker Summary State
  const [summaryData, setSummaryData] = useState<StockBrokerSummaryResponse | null>(null)
  const [loadingSummary, setLoadingSummary] = useState<boolean>(true)
  const [summaryError, setSummaryError] = useState<string | null>(null)
  const [brokerFilter, setBrokerFilter] = useState<FilterType>('all')

  // Tab 2: Historical Accumulation State
  const [accumulationData, setAccumulationData] = useState<StockBrokerAccumulationResponse | null>(null)
  const [loadingAccumulation, setLoadingAccumulation] = useState<boolean>(false)
  const [accumulationError, setAccumulationError] = useState<string | null>(null)
  const [activeRange, setActiveRange] = useState<RangeType>('1B')
  const [hasLoadedHistorical, setHasLoadedHistorical] = useState<boolean>(false)

  // Chart hover state
  const [hoverDateIndex, setHoverDateIndex] = useState<number | null>(null)
  const [hoveredBrokerCode, setHoveredBrokerCode] = useState<string | null>(null)
  const chartRef = useRef<HTMLDivElement>(null)
  const [chartWidth, setChartWidth] = useState<number>(800)

  // 1. Fetch Broker Summary
  const fetchSummary = useCallback(async () => {
    setLoadingSummary(true)
    setSummaryError(null)
    try {
      const data = await getStockBrokerSummaryApi(symbol)
      setSummaryData(data)
    } catch {
      setSummaryError('Data aktivitas broker sedang tidak tersedia.')
    } finally {
      setLoadingSummary(false)
    }
  }, [symbol])

  // 2. Fetch Broker Accumulation
  const fetchAccumulation = useCallback(
    async (range: RangeType) => {
      setLoadingAccumulation(true)
      setAccumulationError(null)
      try {
        let startDate: string | undefined = undefined
        const now = new Date()

        if (range === '1B') {
          const d = new Date(now)
          d.setDate(d.getDate() - 30)
          startDate = d.toISOString().split('T')[0]
        } else if (range === '3B') {
          const d = new Date(now)
          d.setDate(d.getDate() - 90)
          startDate = d.toISOString().split('T')[0]
        }

        const data = await getStockBrokerAccumulationApi(symbol, 5, startDate)
        setAccumulationData(data)
        setHasLoadedHistorical(true)
      } catch {
        setAccumulationError('Data akumulasi broker historis sedang tidak tersedia.')
      } finally {
        setLoadingAccumulation(false)
      }
    },
    [symbol]
  )

  // Initial fetch for summary
  useEffect(() => {
    fetchSummary()
  }, [fetchSummary])

  // Lazy fetch historical accumulation when tab is clicked
  useEffect(() => {
    if (activeTab === 'historical' && !hasLoadedHistorical) {
      fetchAccumulation(activeRange)
    }
  }, [activeTab, hasLoadedHistorical, fetchAccumulation, activeRange])

  // Range change handler
  const handleRangeChange = (range: RangeType) => {
    if (range === activeRange) return
    setActiveRange(range)
    fetchAccumulation(range)
  }

  // Chart resize observer via callback ref
  const chartRefCallback = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      const updateWidth = () => {
        const w = node.clientWidth
        if (w > 0) setChartWidth(w)
      }
      updateWidth()

      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 0) {
            setChartWidth(entry.contentRect.width)
          }
        }
      })
      ro.observe(node)
    }
  }, [])

  // Filtered & sorted brokers table
  const displayedBrokers = useMemo(() => {
    if (!summaryData?.brokers) return []
    let list = [...summaryData.brokers]

    if (brokerFilter === 'buy') {
      list = list.filter((b) => b.net_value > 0)
    } else if (brokerFilter === 'sell') {
      list = list.filter((b) => b.net_value < 0)
    }

    // Default sort: net_value descending
    return list.sort((a, b) => b.net_value - a.net_value)
  }, [summaryData, brokerFilter])

  // Top accumulation & distribution fallback derivations
  const topAccumulationList = useMemo(() => {
    if (summaryData?.top_accumulation && summaryData.top_accumulation.length > 0) {
      return summaryData.top_accumulation.slice(0, 5)
    }
    if (!summaryData?.brokers) return []
    return summaryData.brokers
      .filter((b) => b.net_value > 0)
      .sort((a, b) => b.net_value - a.net_value)
      .slice(0, 5)
  }, [summaryData])

  const topDistributionList = useMemo(() => {
    if (summaryData?.top_distribution && summaryData.top_distribution.length > 0) {
      return summaryData.top_distribution.slice(0, 5)
    }
    if (!summaryData?.brokers) return []
    return summaryData.brokers
      .filter((b) => b.net_value < 0)
      .sort((a, b) => a.net_value - b.net_value) // Most negative first
      .slice(0, 5)
  }, [summaryData])

  // Historical Chart data computations
  const seriesList = useMemo(() => {
    return (accumulationData?.series || []).slice(0, 5)
  }, [accumulationData])

  // Collect all unique sorted dates
  const chartDates = useMemo(() => {
    const dateSet = new Set<string>()
    seriesList.forEach((s) => {
      s.points.forEach((p) => dateSet.add(p.date))
    })
    return Array.from(dateSet).sort()
  }, [seriesList])

  // Min / Max cumulative values for chart scaling
  const { minVal, maxVal, valRange } = useMemo(() => {
    if (seriesList.length === 0 || chartDates.length === 0) {
      return { minVal: 0, maxVal: 100, valRange: 100 }
    }
    let min = 0
    let max = 0
    seriesList.forEach((s) => {
      s.points.forEach((p) => {
        if (p.cumulative_net_value < min) min = p.cumulative_net_value
        if (p.cumulative_net_value > max) max = p.cumulative_net_value
      })
    })

    const padding = Math.max(Math.abs(max - min) * 0.1, 100_000_000)
    const minP = min - padding
    const maxP = max + padding
    return {
      minVal: minP,
      maxVal: maxP,
      valRange: maxP - minP || 1,
    }
  }, [seriesList, chartDates])

  const svgHeight = 260
  const svgWidth = Math.max(300, chartWidth)

  // Zero reference line Y position
  const zeroY = useMemo(() => {
    return svgHeight - ((0 - minVal) / valRange) * (svgHeight - 40) - 20
  }, [minVal, valRange, svgHeight])

  // Compute SVG polyline paths for each broker series
  const brokerPaths = useMemo(() => {
    if (chartDates.length < 2) return []

    return seriesList.map((s, sIdx) => {
      const pointMap = new Map<string, number>()
      s.points.forEach((p) => pointMap.set(p.date, p.cumulative_net_value))

      let lastKnownVal = 0
      const coords = chartDates.map((date, dIdx) => {
        const x = (dIdx / (chartDates.length - 1)) * svgWidth
        if (pointMap.has(date)) {
          lastKnownVal = pointMap.get(date)!
        }
        const y = svgHeight - ((lastKnownVal - minVal) / valRange) * (svgHeight - 40) - 20
        return { x, y, val: lastKnownVal }
      })

      const pathStr = coords.reduce((acc, c, idx) => {
        return idx === 0 ? `M ${c.x} ${c.y}` : `${acc} L ${c.x} ${c.y}`
      }, '')

      const firstX = coords[0]?.x ?? 0
      const lastX = coords[coords.length - 1]?.x ?? svgWidth
      const areaPath = `${pathStr} L ${lastX} ${svgHeight} L ${firstX} ${svgHeight} Z`

      return {
        brokerCode: s.broker_code,
        brokerName: s.broker_name,
        color: BROKER_COLORS[sIdx % BROKER_COLORS.length],
        path: pathStr,
        areaPath,
        coords,
      }
    })
  }, [seriesList, chartDates, svgWidth, svgHeight, minVal, valRange])

  // Sorted summary cards for historical tab
  const sortedHistoricalBrokers = useMemo(() => {
    return [...seriesList].sort((a, b) => b.cumulative_net_value - a.cumulative_net_value)
  }, [seriesList])

  // Hover detection on chart
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (chartDates.length === 0) return
    const rect = e.currentTarget.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const ratio = Math.max(0, Math.min(1, mouseX / rect.width))
    const index = Math.round(ratio * (chartDates.length - 1))
    setHoverDateIndex(index)
  }

  const handleMouseLeave = () => {
    setHoverDateIndex(null)
  }

  const activeHoverDate =
    hoverDateIndex !== null && chartDates[hoverDateIndex]
      ? chartDates[hoverDateIndex]
      : chartDates[chartDates.length - 1]

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      {/* 1. Section Header */}
      <div className="border-b border-[var(--line)] pb-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)] uppercase">
              BANDARMOLOGI
            </span>
            <h2 className="font-mono text-base font-semibold text-[#f0f6fc] mt-0.5">
              Aktivitas Broker
            </h2>
            <p className="text-xs text-[#8b98a5] mt-0.5">
              Ringkasan aktivitas beli, jual, dan akumulasi broker pada saham ini.
            </p>
          </div>

          {/* Compact Tab Switcher */}
          <div className="flex items-center gap-1 bg-[#10151b] p-1 border border-[var(--line)] rounded-sm self-start">
            <button
              onClick={() => setActiveTab('summary')}
              className={`px-3 py-1 font-mono text-xs transition-colors rounded-xs ${
                activeTab === 'summary'
                  ? 'bg-[#1c2430] text-[#f0f6fc] font-semibold border border-[var(--line)] shadow-xs'
                  : 'text-[#8b98a5] hover:text-[#dbe5ee]'
              }`}
            >
              Broker Summary
            </button>
            <button
              onClick={() => setActiveTab('historical')}
              className={`px-3 py-1 font-mono text-xs transition-colors rounded-xs ${
                activeTab === 'historical'
                  ? 'bg-[#1c2430] text-[#f0f6fc] font-semibold border border-[var(--line)] shadow-xs'
                  : 'text-[#8b98a5] hover:text-[#dbe5ee]'
              }`}
            >
              Akumulasi Historis
            </button>
          </div>
        </div>

        {/* Small subtle disclaimer */}
        <p className="mt-2 text-[11px] text-[#556470] font-mono leading-relaxed">
          Aktivitas broker digunakan sebagai konteks transaksi dan tidak menunjukkan identitas investor maupun rekomendasi beli/jual.
        </p>
      </div>

      {/* 2. TAB 1: BROKER SUMMARY */}
      {activeTab === 'summary' && (
        <div className="mt-5 space-y-5">
          {loadingSummary ? (
            // Local Skeleton
            <div className="space-y-4 animate-pulse">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-44 bg-[#10151b] border border-[var(--line)] rounded-sm" />
                <div className="h-44 bg-[#10151b] border border-[var(--line)] rounded-sm" />
              </div>
              <div className="h-64 bg-[#10151b] border border-[var(--line)] rounded-sm" />
            </div>
          ) : summaryError ? (
            <div className="bg-[#12161c] border border-rose-900/40 p-4 text-center">
              <div className="flex items-center justify-center gap-2 text-rose-400 font-mono text-xs">
                <AlertCircle className="w-4 h-4" />
                <span>{summaryError}</span>
              </div>
              <button
                onClick={fetchSummary}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 font-mono text-xs bg-[#1a222c] hover:bg-[#202a36] text-[#f0f6fc] border border-[var(--line)]"
              >
                <RefreshCw className="w-3 h-3" /> Coba Lagi
              </button>
            </div>
          ) : (
            <>
              {/* A. Top Accumulation / Distribution Panels */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono">
                {/* Top Akumulasi */}
                <div className="border border-[var(--line)] bg-[#10151b] p-3.5">
                  <div className="flex items-center justify-between border-b border-[var(--line)] pb-2 mb-3">
                    <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wide">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      TOP AKUMULASI
                    </span>
                    <span className="text-[10px] text-[#6d7c8a]">Net Beli Terbesar</span>
                  </div>

                  <div className="space-y-2.5">
                    {topAccumulationList.length > 0 ? (
                      topAccumulationList.map((broker) => (
                        <div
                          key={broker.broker_code}
                          className="flex items-center justify-between text-xs py-1 border-b border-[#182029] last:border-b-0"
                        >
                          <div>
                            <div className="font-bold text-[#f0f6fc]">{broker.broker_code}</div>
                            <div className="text-[10px] text-[#6d7c8a] truncate max-w-[200px] sm:max-w-[260px]">
                              {broker.broker_name}
                            </div>
                          </div>
                          <div className="text-right font-medium text-emerald-400">
                            {formatBrokerRupiah(broker.net_value, true)}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-xs text-[#6d7c8a] py-3 text-center">
                        Tidak ada broker akumulasi signifikan.
                      </div>
                    )}
                  </div>
                </div>

                {/* Top Distribusi */}
                <div className="border border-[var(--line)] bg-[#10151b] p-3.5">
                  <div className="flex items-center justify-between border-b border-[var(--line)] pb-2 mb-3">
                    <span className="text-xs font-semibold text-rose-400 flex items-center gap-1.5 uppercase tracking-wide">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                      TOP DISTRIBUSI
                    </span>
                    <span className="text-[10px] text-[#6d7c8a]">Net Jual Terbesar</span>
                  </div>

                  <div className="space-y-2.5">
                    {topDistributionList.length > 0 ? (
                      topDistributionList.map((broker) => (
                        <div
                          key={broker.broker_code}
                          className="flex items-center justify-between text-xs py-1 border-b border-[#182029] last:border-b-0"
                        >
                          <div>
                            <div className="font-bold text-[#f0f6fc]">{broker.broker_code}</div>
                            <div className="text-[10px] text-[#6d7c8a] truncate max-w-[200px] sm:max-w-[260px]">
                              {broker.broker_name}
                            </div>
                          </div>
                          <div className="text-right font-medium text-rose-400">
                            {formatBrokerRupiah(broker.net_value, true)}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-xs text-[#6d7c8a] py-3 text-center">
                        Tidak ada broker distribusi signifikan.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* B. Broker Table */}
              <div className="border border-[var(--line)] bg-[#10151b]">
                {/* Table Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 border-b border-[var(--line)] bg-[#0e1319]">
                  <span className="font-mono text-xs font-medium text-[#c9d1d9]">
                    Daftar Transaksi Seluruh Broker
                  </span>

                  {/* Filter: [ Net Buy ] [ Net Sell ] [ Semua ] */}
                  <div className="flex items-center gap-1 font-mono text-[11px]">
                    <button
                      onClick={() => setBrokerFilter('all')}
                      className={`px-2.5 py-0.5 border transition-colors ${
                        brokerFilter === 'all'
                          ? 'bg-[#212c3b] text-[#f0f6fc] border-[#3a4d62] font-semibold'
                          : 'text-[#8b98a5] border-[var(--line)] hover:bg-[#161c24]'
                      }`}
                    >
                      Semua
                    </button>
                    <button
                      onClick={() => setBrokerFilter('buy')}
                      className={`px-2.5 py-0.5 border transition-colors ${
                        brokerFilter === 'buy'
                          ? 'bg-emerald-950/40 text-emerald-300 border-emerald-600/40 font-semibold'
                          : 'text-[#8b98a5] border-[var(--line)] hover:bg-[#161c24]'
                      }`}
                    >
                      Net Buy
                    </button>
                    <button
                      onClick={() => setBrokerFilter('sell')}
                      className={`px-2.5 py-0.5 border transition-colors ${
                        brokerFilter === 'sell'
                          ? 'bg-rose-950/40 text-rose-300 border-rose-600/40 font-semibold'
                          : 'text-[#8b98a5] border-[var(--line)] hover:bg-[#161c24]'
                      }`}
                    >
                      Net Sell
                    </button>
                  </div>
                </div>

                {/* Table Content */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="bg-[#0b0f14] text-[10px] text-[#6d7c8a] uppercase border-b border-[var(--line)]">
                      <tr>
                        <th className="py-2.5 px-3">Broker</th>
                        <th className="py-2.5 px-2 text-right">Buy</th>
                        <th className="py-2.5 px-2 text-right">Sell</th>
                        <th className="py-2.5 px-2 text-right">Net</th>
                        <th className="py-2.5 px-2 text-right">Avg Buy</th>
                        <th className="py-2.5 px-2 text-right">Avg Sell</th>
                        <th className="py-2.5 px-3 text-right">Freq B/S</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {displayedBrokers.length > 0 ? (
                        displayedBrokers.map((broker) => {
                          const isNetPositive = broker.net_value > 0
                          const isNetNegative = broker.net_value < 0

                          return (
                            <tr key={broker.broker_code} className="hover:bg-[#151c24] transition-colors">
                              <td className="py-2 px-3">
                                <div className="font-bold text-[#f0f6fc]">{broker.broker_code}</div>
                                <div className="text-[10px] text-[#6d7c8a] truncate max-w-[130px] sm:max-w-[180px]">
                                  {broker.broker_name}
                                </div>
                              </td>
                              <td className="py-2 px-2 text-right text-[#dbe5ee]">
                                {formatBrokerRupiah(broker.buy_value, false)}
                              </td>
                              <td className="py-2 px-2 text-right text-[#dbe5ee]">
                                {formatBrokerRupiah(broker.sell_value, false)}
                              </td>
                              <td
                                className={`py-2 px-2 text-right font-medium ${
                                  isNetPositive
                                    ? 'text-emerald-400'
                                    : isNetNegative
                                    ? 'text-rose-400'
                                    : 'text-[#8b98a5]'
                                }`}
                              >
                                {formatBrokerRupiah(broker.net_value, true)}
                              </td>
                              <td className="py-2 px-2 text-right text-[#a2b0be]">
                                {formatAveragePrice(broker.buy_average)}
                              </td>
                              <td className="py-2 px-2 text-right text-[#a2b0be]">
                                {formatAveragePrice(broker.sell_average)}
                              </td>
                              <td className="py-2 px-3 text-right text-[#8b98a5] text-[11px]">
                                {formatFrequency(broker.buy_frequency)} / {formatFrequency(broker.sell_frequency)}
                              </td>
                            </tr>
                          )
                        })
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-6 text-center text-[#6d7c8a] text-xs">
                            Tidak ada transaksi broker sesuai filter yang dipilih.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 3. TAB 2: AKUMULASI HISTORIS */}
      {activeTab === 'historical' && (
        <div className="mt-5 space-y-5 font-mono">
          {/* A. Range Control & Legend Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-[#10151b] p-3 border border-[var(--line)]">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#8b98a5]">Akumulasi Broker Historis</span>
              <span className="text-[#3c4852] text-xs">•</span>
              <span className="text-[11px] text-[#6d7c8a]">Top 5 Broker Teraktif</span>
            </div>

            {/* Range Selector: [ 1B ] [ 3B ] [ Semua ] */}
            <div className="flex items-center gap-1 text-xs">
              {(['1B', '3B', 'Semua'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => handleRangeChange(range)}
                  disabled={loadingAccumulation}
                  className={`px-3 py-0.5 border transition-colors ${
                    activeRange === range
                      ? 'bg-[var(--cyan)]/15 text-[var(--cyan)] border-[var(--cyan)]/40 font-semibold'
                      : 'text-[#8b98a5] border-[var(--line)] hover:bg-[#161c24]'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          {loadingAccumulation ? (
            // Chart Skeleton
            <div className="space-y-4 animate-pulse">
              <div className="h-[260px] bg-[#0a0e14] border border-[var(--line)] rounded-sm" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="h-20 bg-[#10151b] border border-[var(--line)]" />
                <div className="h-20 bg-[#10151b] border border-[var(--line)]" />
                <div className="h-20 bg-[#10151b] border border-[var(--line)]" />
              </div>
            </div>
          ) : accumulationError ? (
            <div className="bg-[#12161c] border border-rose-900/40 p-4 text-center">
              <div className="flex items-center justify-center gap-2 text-rose-400 font-mono text-xs">
                <AlertCircle className="w-4 h-4" />
                <span>{accumulationError}</span>
              </div>
              <button
                onClick={() => fetchAccumulation(activeRange)}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 font-mono text-xs bg-[#1a222c] hover:bg-[#202a36] text-[#f0f6fc] border border-[var(--line)]"
              >
                <RefreshCw className="w-3 h-3" /> Coba Lagi
              </button>
            </div>
          ) : seriesList.length === 0 ? (
            <div className="bg-[#10151b] border border-[var(--line)] p-6 text-center text-xs text-[#6d7c8a]">
              Data akumulasi broker historis tidak tersedia untuk rentang waktu ini.
            </div>
          ) : (
            <>
              {/* B & C. Cumulative Net Value Chart */}
              <div className="border border-[var(--line)] bg-[#0a0e14] p-3">
                {/* Legend: broker_code only with interactive focus */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-[var(--line)] text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#6d7c8a] uppercase">Broker:</span>
                    {brokerPaths.map((p) => {
                      const isSelected = hoveredBrokerCode === p.brokerCode
                      return (
                        <button
                          key={p.brokerCode}
                          onMouseEnter={() => setHoveredBrokerCode(p.brokerCode)}
                          onMouseLeave={() => setHoveredBrokerCode(null)}
                          onClick={() =>
                            setHoveredBrokerCode(
                              hoveredBrokerCode === p.brokerCode ? null : p.brokerCode
                            )
                          }
                          className={`flex items-center gap-1.5 px-2 py-0.5 rounded transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#1b2633] border border-[var(--cyan)] shadow-xs'
                              : 'hover:bg-[#151c25] border border-transparent'
                          }`}
                          title={`${p.brokerCode} — ${p.brokerName}`}
                        >
                          <span
                            className="w-2.5 h-1.5 rounded-full"
                            style={{ backgroundColor: p.color }}
                          />
                          <span className="font-bold text-[#f0f6fc] text-xs">
                            {p.brokerCode}
                          </span>
                        </button>
                      )
                    })}
                    {hoveredBrokerCode && (
                      <button
                        onClick={() => setHoveredBrokerCode(null)}
                        className="text-[10px] text-[#8b98a5] hover:text-[#f0f6fc] underline ml-1"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="text-[10px] text-[#556470]">
                    Garis putus-putus = Titik Netral (0 Rp)
                  </div>
                </div>

                {/* SVG Chart Viewport */}
                <div ref={chartRefCallback} className="relative w-full h-[260px] overflow-hidden">
                  <svg
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                    preserveAspectRatio="none"
                    className="w-full h-full cursor-crosshair overflow-visible block"
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                  >
                    <defs>
                      {brokerPaths.map((p) => (
                        <linearGradient
                          key={`grad-${p.brokerCode}`}
                          id={`grad-${p.brokerCode}`}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor={p.color} stopOpacity="0.35" />
                          <stop offset="45%" stopColor={p.color} stopOpacity="0.14" />
                          <stop offset="95%" stopColor={p.color} stopOpacity="0.02" />
                        </linearGradient>
                      ))}
                    </defs>

                    {/* Subtle Horizontal Reference Grid Lines */}
                    {[0.25, 0.75].map((pct, idx) => {
                      const gridVal = minVal + valRange * pct
                      const gridY =
                        svgHeight - ((gridVal - minVal) / valRange) * (svgHeight - 40) - 20
                      if (gridY < 15 || gridY > svgHeight - 15) return null
                      return (
                        <line
                          key={idx}
                          x1="0"
                          y1={gridY}
                          x2={svgWidth}
                          y2={gridY}
                          stroke="#18222e"
                          strokeDasharray="2 4"
                          strokeWidth="1"
                        />
                      )
                    })}

                    {/* Zero Reference Line */}
                    {zeroY >= 0 && zeroY <= svgHeight && (
                      <g>
                        <line
                          x1="0"
                          y1={zeroY}
                          x2={svgWidth}
                          y2={zeroY}
                          stroke="#374151"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                        <text
                          x={svgWidth - 4}
                          y={zeroY - 4}
                          fill="#6b7280"
                          fontSize="9"
                          textAnchor="end"
                          fontFamily="monospace"
                        >
                          0 Rp
                        </text>
                      </g>
                    )}

                    {/* Area Fills under broker curves */}
                    {brokerPaths.map((p) => {
                      const isSelected = hoveredBrokerCode === p.brokerCode
                      const isAnySelected = hoveredBrokerCode !== null
                      const fillOpacity = isSelected ? 1 : isAnySelected ? 0.12 : 0.75

                      return (
                        <path
                          key={`area-${p.brokerCode}`}
                          d={p.areaPath}
                          fill={`url(#grad-${p.brokerCode})`}
                          opacity={fillOpacity}
                          className="transition-opacity duration-200 pointer-events-none"
                        />
                      )
                    })}

                    {/* Broker Polylines */}
                    {brokerPaths.map((p) => {
                      const isSelected = hoveredBrokerCode === p.brokerCode
                      const isAnySelected = hoveredBrokerCode !== null
                      const strokeOpacity = isSelected ? 1 : isAnySelected ? 0.35 : 1
                      const strokeWidth = isSelected ? 2.5 : 2

                      return (
                        <path
                          key={p.brokerCode}
                          d={p.path}
                          fill="none"
                          stroke={p.color}
                          strokeWidth={strokeWidth}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={strokeOpacity}
                          className="transition-all duration-200 pointer-events-none"
                        />
                      )
                    })}

                    {/* Active Hover Crosshair Line */}
                    {hoverDateIndex !== null && chartDates.length > 1 && (
                      <line
                        x1={(hoverDateIndex / (chartDates.length - 1)) * svgWidth}
                        y1="0"
                        x2={(hoverDateIndex / (chartDates.length - 1)) * svgWidth}
                        y2={svgHeight}
                        stroke="#64748b"
                        strokeDasharray="2 2"
                        strokeWidth="1"
                      />
                    )}
                  </svg>

                  {/* Tooltip on Hover */}
                  {hoverDateIndex !== null && activeHoverDate && (
                    <div
                      className={`absolute top-2 ${
                        chartDates.length > 1 &&
                        hoverDateIndex / (chartDates.length - 1) > 0.55
                          ? 'left-2'
                          : 'right-2'
                      } max-w-xs bg-[#0d1218]/95 border border-[var(--line)] p-2.5 shadow-lg pointer-events-none z-10 text-xs`}
                    >
                      <div className="font-bold text-[var(--cyan)] border-b border-[var(--line)] pb-1 mb-1.5">
                        {formatIndonesianDate(activeHoverDate)}
                      </div>

                      <div className="space-y-2">
                        {seriesList.map((s, idx) => {
                          const point = s.points.find((p) => p.date === activeHoverDate)
                          if (!point) return null
                          const color = BROKER_COLORS[idx % BROKER_COLORS.length]

                          return (
                            <div key={s.broker_code} className="text-[11px] leading-tight">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold flex items-center gap-1" style={{ color }}>
                                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
                                  {s.broker_code} — {s.broker_name}
                                </span>
                              </div>
                              <div className="flex justify-between text-[#8b98a5] mt-0.5 pl-2.5">
                                <span>Akumulasi kumulatif:</span>
                                <span className="text-[#f0f6fc] font-semibold">
                                  {formatBrokerRupiah(point.cumulative_net_value, true)}
                                </span>
                              </div>
                              <div className="flex justify-between text-[#8b98a5] pl-2.5">
                                <span>Net hari ini:</span>
                                <span
                                  className={
                                    point.net_value >= 0 ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'
                                  }
                                >
                                  {formatBrokerRupiah(point.net_value, true)}
                                </span>
                              </div>
                              {(point.buy_average || point.sell_average) && (
                                <div className="flex justify-between text-[10px] text-[#6d7c8a] pl-2.5">
                                  <span>Avg B/S:</span>
                                  <span>
                                    {formatAveragePrice(point.buy_average)} / {formatAveragePrice(point.sell_average)}
                                  </span>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* D. Broker Historical Summary Rows / Cards */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#8b98a5]">
                  Ringkasan Akumulasi Broker ({activeRange})
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {sortedHistoricalBrokers.map((broker, idx) => {
                    const isPositive = broker.cumulative_net_value >= 0
                    const color = BROKER_COLORS[idx % BROKER_COLORS.length]

                    return (
                      <div
                        key={broker.broker_code}
                        className="bg-[#10151b] border border-[var(--line)] p-3 hover:bg-[#131a22] transition-colors"
                      >
                        <div className="flex items-baseline justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                            <span className="font-bold text-sm text-[#f0f6fc]">{broker.broker_code}</span>
                          </div>
                          <span
                            className={`text-xs font-semibold ${
                              isPositive ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {formatBrokerRupiah(broker.cumulative_net_value, true)}
                          </span>
                        </div>

                        <div className="text-[10px] text-[#6d7c8a] truncate mt-0.5">
                          {broker.broker_name}
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-[#18202a] text-[11px] space-y-1">
                          <div className="flex justify-between text-[#8b98a5]">
                            <span>Net terakhir:</span>
                            <span
                              className={`font-medium ${
                                broker.latest_net_value >= 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {formatBrokerRupiah(broker.latest_net_value, true)}
                            </span>
                          </div>
                          <div className="flex justify-between text-[#8b98a5]">
                            <span>Net volume terakhir:</span>
                            <span className="text-[#dbe5ee]">
                              {formatLargeVolume(broker.latest_net_volume)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
