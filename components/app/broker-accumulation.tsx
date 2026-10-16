'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import {
  BrokerAccumulationPoint,
  SupportedPeriod,
  PERIOD_MAP,
  REVERSE_PERIOD_MAP,
  formatStockPrice,
  formatLot,
  formatTransactionValue,
  formatIndonesianDate,
} from '@/lib/signal-api'
import { Activity, TrendingUp, TrendingDown, Layers, Zap } from 'lucide-react'

interface BrokerAccumulationProps {
  data: BrokerAccumulationPoint[]
  symbol: string
  activePeriod: SupportedPeriod
  onPeriodChange: (period: SupportedPeriod) => void
  isLoading?: boolean
}

export function BrokerAccumulation({
  data,
  symbol,
  activePeriod,
  onPeriodChange,
  isLoading = false,
}: BrokerAccumulationProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const chartViewportRef = useRef<HTMLDivElement>(null)
  const [viewportWidth, setViewportWidth] = useState<number>(1000)

  const uiPeriods = ['1B', '3B', '6B', '1T'] as const

  useEffect(() => {
    if (!chartViewportRef.current) return
    const updateWidth = () => {
      if (chartViewportRef.current) {
        const w = chartViewportRef.current.clientWidth
        if (w > 0) setViewportWidth(w)
      }
    }
    updateWidth()

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setViewportWidth(entry.contentRect.width)
        }
      }
    })
    ro.observe(chartViewportRef.current)
    return () => ro.disconnect()
  }, [])

  const svgHeight = 200
  const svgWidth = Math.max(300, viewportWidth)

  // Calculate min & max for cumulative volume
  const { minVal, maxVal, valRange, isNetPositive } = useMemo(() => {
    if (data.length === 0) {
      return { minVal: 0, maxVal: 100, valRange: 100, isNetPositive: true }
    }
    const values = data.map((d) => d.cumulative_volume)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const padding = Math.abs(max - min) * 0.15 || 1000
    const minV = min - padding
    const maxV = max + padding
    const latest = values[values.length - 1] || 0
    return {
      minVal: minV,
      maxVal: maxV,
      valRange: maxV - minV || 1,
      isNetPositive: latest >= 0,
    }
  }, [data])

  // Generate SVG path for accumulation line & gradient area
  const { linePath, areaPath, pointCoords } = useMemo(() => {
    if (data.length < 2) {
      return { linePath: '', areaPath: '', pointCoords: [] }
    }

    const coords = data.map((d, idx) => {
      const x = (idx / (data.length - 1)) * svgWidth
      const y = svgHeight - ((d.cumulative_volume - minVal) / valRange) * (svgHeight - 40) - 20
      return { x, y, point: d }
    })

    const lPath = coords.reduce((acc, c, idx) => {
      return idx === 0 ? `M ${c.x} ${c.y}` : `${acc} L ${c.x} ${c.y}`
    }, '')

    const aPath = `${lPath} L ${svgWidth} ${svgHeight} L 0 ${svgHeight} Z`

    return {
      linePath: lPath,
      areaPath: aPath,
      pointCoords: coords,
    }
  }, [data, minVal, valRange, svgWidth, svgHeight])

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const normalizedRatio = Math.max(0, Math.min(1, mouseX / rect.width))
    const index = Math.round(normalizedRatio * (data.length - 1))
    setHoverIndex(index)
  }

  const handleMouseLeave = () => {
    setHoverIndex(null)
  }

  const activePoint =
    hoverIndex !== null && data[hoverIndex]
      ? data[hoverIndex]
      : data[data.length - 1]

  const activeCoord =
    hoverIndex !== null && pointCoords[hoverIndex]
      ? pointCoords[hoverIndex]
      : pointCoords[pointCoords.length - 1]

  const latestPoint = data[data.length - 1]
  const firstPoint = data[0]
  const netChangeCumulative =
    latestPoint && firstPoint
      ? latestPoint.cumulative_volume - firstPoint.cumulative_volume
      : 0

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)] uppercase">
            AKUMULASI BROKER HISTORIS
          </span>
          <span className="text-[#3c4852] font-mono text-xs">/</span>
          {activePoint && (
            <div className="flex items-baseline gap-2 font-mono text-xs">
              <span className="text-[#6d7c8a]">
                {formatIndonesianDate(activePoint.date)}:
              </span>
              <span
                className={`font-semibold ${
                  activePoint.cumulative_volume >= 0
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}
              >
                {activePoint.cumulative_volume >= 0 ? '+' : ''}
                {formatLot(activePoint.cumulative_volume)}
              </span>
              <span className="text-[10px] text-[#6d7c8a] hidden md:inline">
                (Close: Rp{formatStockPrice(activePoint.close)})
              </span>
            </div>
          )}
        </div>

        {/* Period Selector Tabs */}
        <div className="flex items-center gap-1">
          {uiPeriods.map((label) => {
            const periodVal = PERIOD_MAP[label]
            const isActive = activePeriod === periodVal
            return (
              <button
                key={label}
                onClick={() => onPeriodChange(periodVal)}
                disabled={isLoading}
                className={`px-2.5 py-1 font-mono text-xs transition-colors border ${
                  isActive
                    ? 'border-[var(--cyan)] bg-[var(--cyan)]/10 text-[var(--cyan)] font-semibold'
                    : 'border-[var(--line)] bg-[#10151b] text-[#6d7c8a] hover:text-[#c9d1d9] hover:bg-[#161c24]'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Subheader Context */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="text-[#8997a5]">Tren Aliran Bandar:</span>
          <span
            className={`inline-flex items-center gap-1 font-semibold ${
              netChangeCumulative >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {netChangeCumulative >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            {netChangeCumulative >= 0 ? 'Net Akumulasi' : 'Net Distribusi'} (
            {netChangeCumulative >= 0 ? '+' : ''}
            {formatLot(netChangeCumulative)})
          </span>
        </div>

        <div className="text-[11px] text-[#6d7c8a]">
          Garis mencerminkan akumulasi kumulatif institusi/bandar
        </div>
      </div>

      {/* Chart Viewport */}
      <div
        ref={chartViewportRef}
        className="relative mt-3 h-[200px] w-full overflow-hidden bg-[#0a0e14] border border-[var(--line)]"
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0a0e14]/70 backdrop-blur-xs z-20">
            <div className="font-mono text-xs text-[var(--cyan)] animate-pulse flex items-center gap-2">
              <Zap className="w-4 h-4 animate-spin" /> Memuat data akumulasi broker...
            </div>
          </div>
        )}

        <svg
          width={svgWidth}
          height={svgHeight}
          className="cursor-crosshair overflow-visible"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <defs>
            <linearGradient id="bandarGreenGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="bandarRedGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Zero baseline if in range */}
          {minVal < 0 && maxVal > 0 && (
            <line
              x1="0"
              y1={svgHeight - ((0 - minVal) / valRange) * (svgHeight - 40) - 20}
              x2={svgWidth}
              y2={svgHeight - ((0 - minVal) / valRange) * (svgHeight - 40) - 20}
              stroke="#2d3748"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          )}

          {/* Area fill */}
          {areaPath && (
            <path
              d={areaPath}
              fill={isNetPositive ? 'url(#bandarGreenGrad)' : 'url(#bandarRedGrad)'}
            />
          )}

          {/* Cumulative line */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={isNetPositive ? '#10b981' : '#f43f5e'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Active hover crosshair and marker */}
          {activeCoord && (
            <g>
              <line
                x1={activeCoord.x}
                y1="0"
                x2={activeCoord.x}
                y2={svgHeight}
                stroke="#475569"
                strokeDasharray="2 2"
                strokeWidth="1"
              />
              <circle
                cx={activeCoord.x}
                cy={activeCoord.y}
                r="4"
                fill={isNetPositive ? '#10b981' : '#f43f5e'}
                stroke="#0a0e14"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>

        {/* Legend in corner */}
        <div className="absolute bottom-2 right-2 bg-[#0d1117]/80 px-2 py-1 text-[10px] font-mono text-[#6d7c8a] border border-[var(--line)]">
          {REVERSE_PERIOD_MAP[activePeriod]} ({data.length} hari bursa)
        </div>
      </div>
    </div>
  )
}
