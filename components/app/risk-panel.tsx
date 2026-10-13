'use client'

import { AlertTriangle } from 'lucide-react'
import type { StockAnalysis, StockDetail, SignalAIResponse } from '@/lib/signal-api'
import { formatNetForeign } from '@/lib/signal-api'

interface RiskPanelProps {
  aiData?: SignalAIResponse | null
  risks?: string[]
  analysis?: StockAnalysis
  detail?: StockDetail
}

export function RiskPanel({ aiData, risks, analysis, detail }: RiskPanelProps) {
  // If aiData has risiko, use them directly
  let displayRisks: string[] = aiData?.analysis?.risiko || risks || []

  if (!displayRisks.length && (analysis || detail)) {
    const derived: string[] = []

    if (analysis) {
      if (analysis.price < analysis.ema_50) {
        derived.push('Tekanan jual jangka menengah masih aktif karena harga berada di bawah EMA50.')
      }
      if (analysis.rsi_14 < 35) {
        derived.push(`Indikator momentum RSI berada di area ${analysis.rsi_14.toLocaleString('id-ID')}, mendekati kondisi jenuh jual dengan risiko volatilitas tinggi.`)
      } else if (analysis.rsi_14 > 70) {
        derived.push(`Indikator momentum RSI berada di area overbought (${analysis.rsi_14.toLocaleString('id-ID')}), rawan aksi ambil untung jangka pendek.`)
      }
      if (analysis.support_distance_percent <= 2.5) {
        derived.push(`Jarak harga ke level support relatif dekat (${analysis.support_distance_percent.toLocaleString('id-ID')}%). Waspadai risiko penembusan ke bawah.`)
      }
      if (analysis.volume_ratio < 0.8) {
        derived.push(`Volume transaksi relatif sepi (${analysis.volume_ratio.toLocaleString('id-ID')}x rata-rata), sinyal konfirmasi pergerakan lebih rentan noise.`)
      }
    }

    if (detail) {
      if (detail.net_foreign < 0) {
        derived.push(`Terjadi aksi jual bersih asing (net sell) sebesar ${formatNetForeign(detail.net_foreign)} pada sesi terakhir.`)
      }
      if (detail.market_state === 'closed') {
        derived.push('Perdagangan sedang tutup. Data harga mencerminkan penutupan sesi terakhir dan dapat mengalami gap saat sesi berikutnya dibuka.')
      }
    }

    if (derived.length === 0) {
      derived.push('Tingkat volatilitas harga normal tanpa anomali ekstrem pada indikator teknikal saat ini.')
      derived.push('Disiplin manajemen modal dan penentuan titik stop loss tetap direkomendasikan pada setiap posisi.')
    }

    displayRisks = derived
  }

  return (
    <div className="flex h-full flex-col border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3 min-h-[32px]">
        <div className="flex items-center gap-2">
          <AlertTriangle size={15} className="text-[#e5a842] shrink-0" />
          <h3 className="m-0 font-mono text-sm font-medium text-[#e7edf2] leading-none">
            Risiko utama
          </h3>
        </div>
        <span className="font-mono text-[10px] text-[#556470] leading-none">
          FAKTOR RISIKO
        </span>
      </div>

      <ul className="mt-4 space-y-2.5">
        {displayRisks.map((risk, index) => (
          <li
            key={index}
            className="flex items-start gap-2.5 text-xs text-[#b8c5d1] leading-relaxed"
          >
            <span className="font-mono text-[10px] text-[#5e6e7c] mt-0.5">
              [{index + 1}]
            </span>
            <span>{risk}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

