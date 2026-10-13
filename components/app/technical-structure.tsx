'use client'

import { StockAnalysis, StockDetail, formatStockPrice, formatStockDecimal } from '@/lib/signal-api'

interface TechnicalStructureProps {
  analysis: StockAnalysis
  detail?: StockDetail
}

export function TechnicalStructure({
  analysis,
  detail,
}: TechnicalStructureProps) {
  const price = detail?.price ?? analysis.price
  const priceAboveEma20 = price >= analysis.ema_20
  const ema20AboveEma50 = analysis.ema_20 >= analysis.ema_50

  const priceEmaDiff =
    analysis.ema_20 > 0
      ? ((price - analysis.ema_20) / analysis.ema_20) * 100
      : 0

  const rsiDetail =
    analysis.rsi_14 < 30
      ? 'Kondisi jenuh jual (oversold <30)'
      : analysis.rsi_14 < 45
      ? 'Momentum cenderung lemah (<45)'
      : analysis.rsi_14 <= 55
      ? 'Momentum seimbang di area netral'
      : analysis.rsi_14 <= 70
      ? 'Momentum sehat dan belum overbought'
      : 'Kondisi jenuh beli (overbought >70)'

  const volumeDetail =
    analysis.volume_ratio >= 1.5
      ? 'Lonjakan volume signifikan di atas rata-rata'
      : analysis.volume_ratio >= 1.0
      ? 'Partisipasi pasar di atas rata-rata harian'
      : 'Aktivitas volume di bawah rata-rata harian'

  const items = [
    {
      condition: priceAboveEma20 ? 'Harga > EMA20' : 'Harga < EMA20',
      status: priceAboveEma20 ? 'Positif' : 'Negatif',
      detail: `Harga ${priceAboveEma20 ? 'di atas' : 'di bawah'} EMA20 (${formatStockDecimal(Math.abs(priceEmaDiff), 2)}%)`,
      color: priceAboveEma20 ? 'text-emerald-400' : 'text-[#ef7979]',
    },
    {
      condition: ema20AboveEma50 ? 'EMA20 > EMA50' : 'EMA20 < EMA50',
      status: ema20AboveEma50 ? 'Struktur bullish' : 'Struktur bearish',
      detail: `EMA20 (${formatStockPrice(analysis.ema_20)}) ${
        ema20AboveEma50 ? 'di atas' : 'di bawah'
      } EMA50 (${formatStockPrice(analysis.ema_50)})`,
      color: ema20AboveEma50 ? 'text-emerald-400' : 'text-[#ef7979]',
    },
    {
      condition: 'Status RSI 14',
      status: formatStockDecimal(analysis.rsi_14, 1),
      detail: rsiDetail,
      color: 'text-[#e7edf2]',
    },
    {
      condition: 'Volume vs rata-rata 20 hari',
      status: `${formatStockDecimal(analysis.volume_ratio, 2)}x rata-rata`,
      detail: volumeDetail,
      color: analysis.volume_ratio >= 1.0 ? 'text-[var(--cyan)]' : 'text-[#e7edf2]',
    },
    {
      condition: 'Jarak ke support',
      status: `${formatStockDecimal(analysis.support_distance_percent, 2)}%`,
      detail: `Jarak terhadap support terdekat (${formatStockPrice(analysis.support)})`,
      color: 'text-[#8b9aa6]',
    },
    {
      condition: 'Jarak ke resistance',
      status: `${formatStockDecimal(analysis.resistance_distance_percent, 2)}%`,
      detail: `Jarak terhadap resistance terdekat (${formatStockPrice(analysis.resistance)})`,
      color: 'text-[#8b9aa6]',
    },
  ]

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
        <div>
          <span className="font-mono text-[10px] tracking-wider text-[#637382]">
            RELASI INDIKATOR
          </span>
          <h3 className="font-mono text-sm font-medium text-[#e7edf2]">
            Kondisi teknikal
          </h3>
        </div>
        <span className="font-mono text-[10px] text-[#556470]">
          DIHITUNG DARI DATA REAL
        </span>
      </div>

      <div className="mt-4 divide-y divide-white/5">
        {items.map((it) => (
          <div
            key={it.condition}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-2.5 gap-1 font-mono text-xs"
          >
            <div>
              <span className="text-[#a4b2be] font-medium">{it.condition}</span>
              <div className="text-[10px] text-[#63727f]">{it.detail}</div>
            </div>
            <div className={`text-right sm:text-right font-medium ${it.color}`}>
              {it.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
