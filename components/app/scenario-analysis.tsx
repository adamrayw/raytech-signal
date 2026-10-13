'use client'

import type { SignalAIResponse, StockAnalysis } from '@/lib/signal-api'
import { formatStockPrice } from '@/lib/signal-api'

interface ScenarioAnalysisProps {
  aiData?: SignalAIResponse | null
  analysis?: StockAnalysis | null
}

export function ScenarioAnalysis({ aiData, analysis }: ScenarioAnalysisProps) {
  // Numbers MUST come from metrics (or analysis fallback)
  const support = aiData?.metrics?.support ?? analysis?.support ?? 0
  const resistance = aiData?.metrics?.resistance ?? analysis?.resistance ?? 0

  const supportFormatted = formatStockPrice(support)
  const resistanceFormatted = formatStockPrice(resistance)

  const bullishContext =
    aiData?.analysis?.skenario_bullish ||
    `Peluang kelanjutan tren penguatan bisa meningkat jika harga menembus level resistance ${resistanceFormatted} dengan konfirmasi volume yang memadai.`

  const neutralContext =
    aiData?.analysis?.skenario_netral ||
    `Harga masih berpotensi bergerak konsolidasi di dalam rentang ${supportFormatted} hingga ${resistanceFormatted} selama belum ada konfirmasi arah yang lebih tegas.`

  const bearishContext =
    aiData?.analysis?.skenario_bearish ||
    `Jika level support ${supportFormatted} ditembus ke bawah, struktur harga jangka pendek berisiko melemah lebih lanjut.`

  const scenarios = [
    {
      title: 'Skenario bullish',
      tag: 'BULLISH',
      borderAccent: 'border-l-[var(--cyan)]',
      badgeColor: 'text-[var(--cyan)] border-[var(--cyan)]/30 bg-[var(--cyan)]/10',
      trigger: `> ${resistanceFormatted}`,
      triggerLabel: 'PEMICU',
      context: bullishContext,
    },
    {
      title: 'Skenario netral',
      tag: 'NETRAL',
      borderAccent: 'border-l-[#728392]',
      badgeColor: 'text-[#9aa7b3] border-white/10 bg-white/5',
      trigger: `${supportFormatted} – ${resistanceFormatted}`,
      triggerLabel: 'RENTANG',
      context: neutralContext,
    },
    {
      title: 'Skenario bearish',
      tag: 'BEARISH',
      borderAccent: 'border-l-[#ef7979]',
      badgeColor: 'text-[#ef7979] border-[#ef7979]/30 bg-[#ef7979]/10',
      trigger: `< ${supportFormatted}`,
      triggerLabel: 'PEMICU',
      context: bearishContext,
    },
  ]

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-b border-[var(--line)] pb-4">
        <div>
          <span className="font-mono text-[10px] tracking-wider text-[#637380]">
            PENALARAN KONDISIONAL
          </span>
          <h3 className="font-mono text-sm font-medium text-[#f0f6fc]">
            Analisis skenario
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[9px] tracking-wider text-[#8b9aa7]">
            SKENARIO — BUKAN PREDIKSI
          </span>
        </div>
      </div>

      {/* 3 columns on desktop, stack vertically on mobile */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        {scenarios.map((item) => (
          <div
            key={item.tag}
            className={`border border-white/5 border-l-2 ${item.borderAccent} bg-[#10151b] p-4 flex flex-col justify-between transition-colors hover:border-white/10`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#e7edf2]">
                  {item.title}
                </span>
                <span
                  className={`border px-1.5 py-0.5 font-mono text-[9px] tracking-wider ${item.badgeColor}`}
                >
                  {item.tag}
                </span>
              </div>

              <div className="mt-3 border-y border-white/5 py-2 font-mono text-xs">
                <span className="text-[10px] text-[#697987] block">
                  {item.triggerLabel}
                </span>
                <span className="mt-0.5 font-medium text-[#f0f6fc] block">
                  {item.trigger}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#b4c1cc] font-sans">
                &quot;{item.context}&quot;
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
