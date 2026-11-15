'use client'

import { Compass, Layers, Crosshair, ArrowUpDown, AlertCircle, RefreshCw } from 'lucide-react'
import type { SignalAIResponse } from '@/lib/signal-api'
import {
  formatStockPrice,
  formatStockDecimal,
  formatNetForeign,
  formatIndonesianDate,
} from '@/lib/signal-api'

interface AIAnalysisProps {
  data?: SignalAIResponse | null
  isLoading?: boolean
  error?: boolean
  onRetry?: () => void
  symbol: string
}

export function AIAnalysis({
  data,
  isLoading = false,
  error = false,
  onRetry,
  symbol,
}: AIAnalysisProps) {
  // 1. Loading Skeleton inside the card only
  if (isLoading) {
    return (
      <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-6 animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[var(--line)] pb-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold tracking-wider text-[var(--cyan)]">
              SIGNAL AI
            </span>
            <span className="border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[9px] tracking-wider text-[#697987]">
              MEMUAT...
            </span>
          </div>
          <div className="h-3 w-32 bg-white/5" />
        </div>
        <div className="mt-5 space-y-4">
          <div className="border border-white/5 bg-[#10151b] p-4 space-y-2">
            <div className="h-3 w-24 bg-white/10" />
            <div className="h-4 w-3/4 bg-white/5" />
            <div className="h-4 w-1/2 bg-white/5" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-white/5 bg-[#10151b] p-4 h-24 bg-white/[0.02]" />
            <div className="border border-white/5 bg-[#10151b] p-4 h-24 bg-white/[0.02]" />
          </div>
        </div>
      </div>
    )
  }

  // 2. Error State inside the card only
  if (error || !data) {
    return (
      <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-6">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold tracking-wider text-[#798895]">
              SIGNAL AI
            </span>
            <span className="border border-red-500/20 bg-red-950/20 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-red-400">
              TIDAK TERSEDIA
            </span>
          </div>
        </div>
        <div className="mt-5 border border-white/5 bg-[#10151b] p-6 text-center sm:text-left sm:flex sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-[#e2edf6] font-mono text-sm">
              <AlertCircle size={15} className="text-[#e5a842]" />
              <span>Analisis Signal AI sedang tidak tersedia.</span>
            </div>
            <p className="text-xs text-[#7e8e9c]">
              Data teknikal dan level penting tetap dapat digunakan.
            </p>
          </div>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-4 sm:mt-0 inline-flex items-center gap-1.5 border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-xs text-[#cbd7e2] hover:border-[var(--cyan)] hover:text-[var(--cyan)] transition-colors"
            >
              <RefreshCw size={12} /> Coba lagi
            </button>
          )}
        </div>
      </div>
    )
  }

  // 3. Normal / Degraded Fallback Render
  const { facts, metrics, analysis, ai_assisted, ai_fallback, source_date, disclaimer } = data

  const isNetForeignPositive = metrics.net_foreign > 0
  const isNetForeignNegative = metrics.net_foreign < 0
  const netForeignFormatted = formatNetForeign(metrics.net_foreign)

  // Badge status logic
  const isAiAssisted = data?.ai_assisted === true && data?.ai_fallback === false

  const badgeLabel = isAiAssisted ? 'AI ASSISTED' : 'ANALISIS SISTEM'

  const badgeTooltip = isAiAssisted
    ? 'Narasi dibantu AI berdasarkan fakta dan metrik yang dihitung Raytech Signal.'
    : 'Interpretasi dihasilkan langsung oleh engine Raytech Signal.'

  const badgeClass = isAiAssisted
    ? 'border-[var(--cyan)]/30 bg-[var(--cyan)]/10 text-[var(--cyan)]'
    : 'border-white/10 bg-white/5 text-[#9aa8b5]'

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[var(--line)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold tracking-wider text-[var(--cyan)]">
              SIGNAL AI
            </span>
            <span
              title={badgeTooltip}
              className={`border px-1.5 py-0.5 font-mono text-[9px] tracking-wider ${badgeClass}`}
            >
              {badgeLabel}
            </span>
          </div>
          <h3 className="mt-1 font-mono text-sm font-medium text-[#f0f6fc]">
            Interpretasi pasar terstruktur
          </h3>
        </div>
        <div className="font-mono text-[11px] text-[#637380]">
          Data {formatIndonesianDate(source_date)}
        </div>
      </div>

      {/* Technical Fact Badges */}
      <div className="mt-4 flex flex-wrap gap-2">
        {/* Structure badge */}
        {facts.structure === 'bearish' && (
          <span className="border border-[#ef7979]/20 bg-[#ef7979]/10 px-2 py-0.5 font-mono text-[10px] text-[#ef7979]">
            Bearish
          </span>
        )}
        {facts.structure === 'bullish' && (
          <span className="border border-[var(--cyan)]/20 bg-[var(--cyan)]/10 px-2 py-0.5 font-mono text-[10px] text-[var(--cyan)]">
            Bullish
          </span>
        )}
        {facts.structure === 'mixed' && (
          <span className="border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#93a2b0]">
            Struktur campuran
          </span>
        )}

        {/* Momentum badge */}
        {facts.momentum === 'weak' && (
          <span className="border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#a0adb8]">
            Momentum lemah
          </span>
        )}
        {facts.momentum === 'strong' && (
          <span className="border border-[var(--cyan)]/20 bg-[var(--cyan)]/10 px-2 py-0.5 font-mono text-[10px] text-[var(--cyan)]">
            Momentum kuat
          </span>
        )}
        {facts.momentum === 'overbought' && (
          <span className="border border-[#e5a842]/20 bg-[#e5a842]/10 px-2 py-0.5 font-mono text-[10px] text-[#e5a842]">
            Overbought
          </span>
        )}
        {facts.momentum === 'oversold' && (
          <span className="border border-[#e5a842]/20 bg-[#e5a842]/10 px-2 py-0.5 font-mono text-[10px] text-[#e5a842]">
            Oversold
          </span>
        )}

        {/* Volume badge */}
        {facts.volume === 'normal' && (
          <span className="border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#8c9ca9]">
            Volume normal
          </span>
        )}
        {facts.volume === 'high' && (
          <span className="border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[var(--cyan)]">
            Volume tinggi
          </span>
        )}
        {facts.volume === 'low' && (
          <span className="border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#8c9ca9]">
            Volume rendah
          </span>
        )}

        {/* Foreign flow badge */}
        {facts.foreign_flow === 'net_buy' && (
          <span className="border border-emerald-500/20 bg-emerald-950/20 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
            Net buy asing
          </span>
        )}
        {facts.foreign_flow === 'net_sell' && (
          <span className="border border-red-500/20 bg-red-950/20 px-2 py-0.5 font-mono text-[10px] text-red-400">
            Net sell asing
          </span>
        )}

        {/* Near level badges */}
        {facts.near_support && (
          <span className="border border-[#e5a842]/20 bg-[#e5a842]/10 px-2 py-0.5 font-mono text-[10px] text-[#e5a842]">
            Dekat support
          </span>
        )}
        {facts.near_resistance && (
          <span className="border border-[var(--cyan)]/20 bg-[var(--cyan)]/10 px-2 py-0.5 font-mono text-[10px] text-[var(--cyan)]">
            Dekat resistance
          </span>
        )}
      </div>
      <p className="mt-2 mb-0 font-mono text-[10px] text-[#637380]">
        Label struktur dan aliran dana adalah konteks analisis, bukan rekomendasi investasi.
      </p>

      <div className="mt-5 space-y-4">
        {/* Ringkasan (Primary narrative) */}
        <div className="border border-white/5 bg-[#10151b] p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#798a98]">
            Ringkasan
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#d4dfe8] font-sans">
            &quot;{analysis.ringkasan}&quot;
          </p>
        </div>

        {/* Kondisi Pasar & Momentum Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Kondisi Pasar */}
          <div className="border border-white/5 bg-[#10151b] p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#81919f]">
                <Compass size={13} className="text-[var(--cyan)]" />
                <span className="tracking-wider">Kondisi pasar</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#b8c5d0] font-sans">
                &quot;{analysis.kondisi_pasar}&quot;
              </p>
            </div>
          </div>

          {/* Momentum */}
          <div className="border border-white/5 bg-[#10151b] p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#81919f]">
                <Layers size={13} className="text-[var(--cyan)]" />
                <span className="tracking-wider">Momentum</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#b8c5d0] font-sans">
                &quot;{analysis.momentum}&quot;
              </p>
            </div>
          </div>
        </div>

        {/* Level Penting */}
        <div className="border border-white/5 bg-[#10151b] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#81919f]">
              <Crosshair size={13} className="text-[var(--cyan)]" />
              <span className="tracking-wider">LEVEL PENTING</span>
            </div>
            <span className="font-mono text-[10px] text-[#556470]">
              METRIK RESMI
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-4 border-b border-[var(--line)] pb-3">
            <div>
              <span className="font-mono text-[10px] text-[#697a88] block">
                SUPPORT
              </span>
              <span className="mt-1 font-mono text-base font-medium text-[#e7edf2] block">
                {formatStockPrice(metrics.support)}
              </span>
              <span className="font-mono text-[10px] text-[#556470]">
                Jarak: {formatStockDecimal(metrics.support_distance_percent, 2)}%
              </span>
            </div>
            <div className="border-l border-[var(--line)] pl-4">
              <span className="font-mono text-[10px] text-[#697a88] block">
                RESISTANCE
              </span>
              <span className="mt-1 font-mono text-base font-medium text-[#e7edf2] block">
                {formatStockPrice(metrics.resistance)}
              </span>
              <span className="font-mono text-[10px] text-[#556470]">
                Jarak: {formatStockDecimal(metrics.resistance_distance_percent, 2)}%
              </span>
            </div>
          </div>

          {analysis.level_penting && (
            <p className="mt-3 text-xs leading-relaxed text-[#9fb0be] font-sans">
              {analysis.level_penting}
            </p>
          )}
        </div>

        {/* Foreign Flow */}
        <div className="border border-white/5 bg-[#10151b] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#81919f]">
              <ArrowUpDown size={13} className="text-[var(--cyan)]" />
              <span className="tracking-wider">FOREIGN FLOW</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span
                className={
                  isNetForeignPositive
                    ? 'text-emerald-400'
                    : isNetForeignNegative
                    ? 'text-red-400'
                    : 'text-[#8b9aa7]'
                }
              >
                {netForeignFormatted.text}
              </span>
              <span className="text-[10px] text-[#647482]">
                ({netForeignFormatted.label})
              </span>
            </div>
          </div>

          {analysis.foreign_flow && (
            <p className="mt-2 text-xs leading-relaxed text-[#a0adb8] font-sans">
              {analysis.foreign_flow}
            </p>
          )}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-5 border-t border-[var(--line)] pt-3">
        <p className="font-mono text-[10px] text-[#556470] leading-normal">
          {disclaimer || 'Analisis ini bersifat informatif dan bukan rekomendasi investasi.'}
        </p>
      </div>
    </div>
  )
}
