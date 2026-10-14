'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import {
  StockHistoryPoint,
  SupportedPeriod,
  PERIOD_MAP,
  REVERSE_PERIOD_MAP,
  formatStockPrice,
  formatIndonesianDate,
} from '@/lib/signal-api'

interface PriceChartProps {
  points: StockHistoryPoint[]
  symbol: string
  activePeriod: SupportedPeriod
  onPeriodChange: (period: SupportedPeriod) => void
  isLoading?: boolean
}

export function PriceChart({
  points,
  symbol,
  activePeriod,
  onPeriodChange,
  isLoading = false,
}: PriceChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [showOverlays, setShowOverlays] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)
  const chartViewportRef = useRef<HTMLDivElement>(null)
  const [viewportWidth, setViewportWidth] = useState<number>(1000)

  const uiPeriods = ['1B', '3B', '6B', '1T'] as const

  // Dynamically update width on mount and window resize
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

  const svgHeight = 280
  const svgWidth = Math.max(300, viewportWidth)

  // Calculate scales and boundaries
  const { minPrice, maxPrice, priceRange } = useMemo(() => {
    if (points.length === 0) {
      return { minPrice: 0, maxPrice: 100, priceRange: 100 }
    }
    const prices = points.map((p) => p.close)
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    const padding = (max - min) * 0.1 || 10
    const minP = Math.floor(min - padding)
    const maxP = Math.ceil(max + padding)
    return {
      minPrice: minP,
      maxPrice: maxP,
      priceRange: maxP - minP || 1,
    }
  }, [points])

  // Generate SVG paths
  const { linePath, areaPath, ema20Path, ema50Path, pointCoords } = useMemo(() => {
    if (points.length < 2) {
      return { linePath: '', areaPath: '', ema20Path: '', ema50Path: '', pointCoords: [] }
    }

    const coords = points.map((p, idx) => {
      const x = (idx / (points.length - 1)) * svgWidth
      const y = svgHeight - ((p.close - minPrice) / priceRange) * (svgHeight - 40) - 20
      const ema20Y =
        p.ema20 !== undefined
          ? svgHeight - ((p.ema20 - minPrice) / priceRange) * (svgHeight - 40) - 20
          : undefined
      const ema50Y =
        p.ema50 !== undefined
          ? svgHeight - ((p.ema50 - minPrice) / priceRange) * (svgHeight - 40) - 20
          : undefined
      return { x, y, ema20Y, ema50Y, point: p }
    })

    const lPath = coords.reduce((acc, c, idx) => {
      return idx === 0 ? `M ${c.x} ${c.y}` : `${acc} L ${c.x} ${c.y}`
    }, '')

    const aPath = `${lPath} L ${svgWidth} ${svgHeight} L 0 ${svgHeight} Z`

    const e20Coords = coords.filter((c) => c.ema20Y !== undefined)
    const e20Path = e20Coords.reduce((acc, c, idx) => {
      return idx === 0 ? `M ${c.x} ${c.ema20Y}` : `${acc} L ${c.x} ${c.ema20Y}`
    }, '')

    const e50Coords = coords.filter((c) => c.ema50Y !== undefined)
    const e50Path = e50Coords.reduce((acc, c, idx) => {
      return idx === 0 ? `M ${c.x} ${c.ema50Y}` : `${acc} L ${c.x} ${c.ema50Y}`
    }, '')

    return {
      linePath: lPath,
      areaPath: aPath,
      ema20Path: e20Path,
      ema50Path: e50Path,
      pointCoords: coords,
    }
  }, [points, minPrice, priceRange, svgWidth, svgHeight])

  // Hover detection
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const normalizedRatio = Math.max(0, Math.min(1, mouseX / rect.width))
    const index = Math.round(normalizedRatio * (points.length - 1))
    setHoverIndex(index)
  }

  const handleMouseLeave = () => {
    setHoverIndex(null)
  }

  const activePoint =
    hoverIndex !== null && points[hoverIndex]
      ? points[hoverIndex]
      : points[points.length - 1]

  const activeCoord =
    hoverIndex !== null && pointCoords[hoverIndex]
      ? pointCoords[hoverIndex]
      : pointCoords[pointCoords.length - 1]

  const formatDateLabel = (dateStr: string) => {
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return dateStr
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
      })
    } catch {
      return dateStr
    }
  }

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-6" ref={containerRef}>
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)]">
            PERGERAKAN HARGA
          </span>
          <span className="text-[#3c4852] font-mono text-xs">/</span>
          {activePoint && (
            <div className="flex items-baseline gap-2 font-mono text-xs">
              <span className="text-[#6d7c8a]">
                {formatIndonesianDate(activePoint.date)}:
              </span>
              <span className="text-base font-medium text-[#f0f6fc]">
                Rp{formatStockPrice(activePoint.close)}
              </span>
              {activePoint.ema20 !== undefined && showOverlays && (
                <span className="hidden md:inline text-[10px] text-[var(--cyan)]/80">
                  EMA20: {formatStockPrice(activePoint.ema20)}
                </span>
              )}
              {activePoint.ema50 !== undefined && showOverlays && (
                <span className="hidden md:inline text-[10px] text-[#3b82f6]/80">
                  EMA50: {formatStockPrice(activePoint.ema50)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Timeframe Selector & Overlay Toggles */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <button
            onClick={() => setShowOverlays(!showOverlays)}
            className={`font-mono text-[10px] border px-2 py-0.5 transition-colors ${
              showOverlays
                ? 'border-[var(--cyan)]/40 text-[var(--cyan)] bg-[var(--cyan)]/5'
                : 'border-white/10 text-[#606f7d]'
            }`}
          >
            EMA 20/50
          </button>

          <div className="flex items-center border border-[var(--line)] bg-[#10151b]">
            {uiPeriods.map((uiKey) => {
              const apiPeriod = PERIOD_MAP[uiKey]
              const isActive = activePeriod === apiPeriod
              return (
                <button
                  key={uiKey}
                  onClick={() => {
                    onPeriodChange(apiPeriod)
                    setHoverIndex(null)
                  }}
                  disabled={isLoading}
                  className={`px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    isActive
                      ? 'bg-[var(--cyan)]/15 text-[var(--cyan)] font-medium'
                      : 'text-[#6e7d8c] hover:text-white'
                  }`}
                >
                  {uiKey}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Main Technical Chart Viewport */}
      <div className="relative mt-4 select-none w-full" ref={chartViewportRef}>
        {isLoading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0d1117]/60 backdrop-blur-2xs">
            <span className="font-mono text-xs text-[var(--cyan)]">Memuat data histori...</span>
          </div>
        )}

        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          preserveAspectRatio="none"
          className="w-full h-[280px] sm:h-[320px] overflow-visible cursor-crosshair block"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines & Price Ticks */}
          {[0.1, 0.35, 0.6, 0.85].map((fraction, i) => {
            const y = svgHeight * fraction
            const priceVal = Math.round(maxPrice - fraction * priceRange)
            return (
              <g key={i}>
                <line
                  x1="0"
                  y1={y}
                  x2={svgWidth}
                  y2={y}
                  stroke="#ffffff"
                  strokeOpacity="0.06"
                  strokeDasharray="2 4"
                />
                <text
                  x={svgWidth - 6}
                  y={y - 4}
                  fill="#4c5965"
                  fontSize="9"
                  fontFamily="monospace"
                  textAnchor="end"
                >
                  {formatStockPrice(priceVal)}
                </text>
              </g>
            )
          })}

          {/* Subtle Area Fill */}
          {areaPath && <path d={areaPath} fill="url(#chartGradient)" />}

          {/* EMA Overlays (Calculated client-side from actual close series) */}
          {showOverlays && ema50Path && (
            <path
              d={ema50Path}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="1.2"
              strokeOpacity="0.6"
              strokeDasharray="3 3"
            />
          )}
          {showOverlays && ema20Path && (
            <path
              d={ema20Path}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="1.2"
              strokeOpacity="0.5"
            />
          )}

          {/* Main Price Line */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="1.8"
            />
          )}

          {/* Crosshair & Active Point */}
          {activeCoord && (
            <g>
              <line
                x1={activeCoord.x}
                y1="0"
                x2={activeCoord.x}
                y2={svgHeight}
                stroke="#22d3ee"
                strokeOpacity="0.3"
                strokeDasharray="2 2"
              />
              <line
                x1="0"
                y1={activeCoord.y}
                x2={svgWidth}
                y2={activeCoord.y}
                stroke="#22d3ee"
                strokeOpacity="0.2"
                strokeDasharray="2 2"
              />
              <circle
                cx={activeCoord.x}
                cy={activeCoord.y}
                r="4"
                fill="#22d3ee"
                stroke="#080a0d"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>

        {/* X-Axis Date Labels */}
        <div className="mt-2 flex justify-between border-t border-[var(--line)] pt-2 font-mono text-[10px] text-[#556470]">
          {points
            .filter((_, idx) => idx % Math.ceil(points.length / 6) === 0 || idx === points.length - 1)
            .map((p, i) => (
              <span key={i}>{formatDateLabel(p.date)}</span>
            ))}
        </div>
      </div>

      {/* Chart Footer Indicator Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3 font-mono text-[10px] text-[#61717e]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-[var(--cyan)]" />
            <span>Garis harga (Penutupan)</span>
          </div>
          {showOverlays && (
            <>
              <div className="flex items-center gap-1.5">
                <span className="h-0.5 w-3 bg-[var(--cyan)] opacity-60" />
                <span>EMA 20</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-0.5 w-3 bg-[#3b82f6] opacity-60" />
                <span>EMA 50</span>
              </div>
            </>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span>Rentang: Rp{formatStockPrice(minPrice)} — Rp{formatStockPrice(maxPrice)}</span>
          <span className="border border-white/10 px-1 text-[9px] text-[#71818e]">
            {REVERSE_PERIOD_MAP[activePeriod]} ({points.length} candle harian)
          </span>
        </div>
      </div>
    </div>
  )
}
