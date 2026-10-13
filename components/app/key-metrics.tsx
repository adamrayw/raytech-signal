'use client'

import { StockAnalysis, StockDetail, formatStockPrice, formatStockDecimal } from '@/lib/signal-api'

interface KeyMetricsProps {
  analysis: StockAnalysis
  detail?: StockDetail
}

export function KeyMetrics({ analysis, detail }: KeyMetricsProps) {
  const trendLabel =
    analysis.trend?.toLowerCase() === 'bullish'
      ? 'Bullish'
      : analysis.trend?.toLowerCase() === 'bearish'
      ? 'Bearish'
      : 'Netral'

  const trendHighlight =
    analysis.trend?.toLowerCase() === 'bullish'
      ? 'text-[var(--cyan)]'
      : analysis.trend?.toLowerCase() === 'bearish'
      ? 'text-[#ef7979]'
      : 'text-[#a1afbc]'

  const momentumLabel =
    analysis.momentum?.toLowerCase() === 'positive'
      ? 'Positif'
      : analysis.momentum?.toLowerCase() === 'negative'
      ? 'Negatif'
      : analysis.momentum?.toLowerCase() === 'overbought'
      ? 'Overbought'
      : analysis.momentum?.toLowerCase() === 'oversold'
      ? 'Oversold'
      : 'Netral'

  const momentumHighlight =
    analysis.momentum?.toLowerCase() === 'positive'
      ? 'text-emerald-400'
      : analysis.momentum?.toLowerCase() === 'negative'
      ? 'text-[#ef7979]'
      : 'text-[#a1afbc]'

  const metrics = [
    {
      label: 'Tren',
      value: trendLabel,
      highlight: trendHighlight,
    },
    {
      label: 'Momentum',
      value: momentumLabel,
      highlight: momentumHighlight,
    },
    {
      label: 'RSI 14',
      value: formatStockDecimal(analysis.rsi_14, 1),
      highlight: 'text-[#e7edf2]',
    },
    {
      label: 'EMA 20',
      value: formatStockPrice(analysis.ema_20),
      highlight: 'text-[#e7edf2]',
    },
    {
      label: 'EMA 50',
      value: formatStockPrice(analysis.ema_50),
      highlight: 'text-[#e7edf2]',
    },
    {
      label: 'Rasio volume',
      value: `${formatStockDecimal(analysis.volume_ratio, 2)}x`,
      highlight: analysis.volume_ratio > 1.2 ? 'text-[var(--cyan)]' : 'text-[#e7edf2]',
    },
    {
      label: 'Support',
      value: formatStockPrice(analysis.support),
      highlight: 'text-[#e7edf2]',
    },
    {
      label: 'Resistance',
      value: formatStockPrice(analysis.resistance),
      highlight: 'text-[#e7edf2]',
    },
    {
      label: 'Rentang Harian',
      value: detail ? `${formatStockPrice(detail.low)} — ${formatStockPrice(detail.high)}` : '—',
      highlight: 'text-[#e7edf2]',
    },
  ]

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
        <div>
          <span className="font-mono text-[10px] tracking-wider text-[#637382]">
            INDIKATOR UTAMA
          </span>
          <h3 className="font-mono text-sm font-medium text-[#e7edf2]">
            Struktur pasar
          </h3>
        </div>
        <span className="font-mono text-[10px] text-[#556470]">
          ANALISIS TEKNIKAL REAL
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-0 border-t border-l border-[var(--line)]">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="border-r border-b border-[var(--line)] bg-[#10151b] p-3 transition-colors hover:bg-[#121921]"
          >
            <div className="font-mono text-[10px] tracking-wider text-[#687784]">
              {m.label}
            </div>
            <div className={`mt-1 font-mono text-sm font-medium ${m.highlight}`}>
              {m.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
