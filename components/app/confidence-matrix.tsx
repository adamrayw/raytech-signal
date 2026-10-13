'use client'

import { ConfidenceMatrix as IConfidenceMatrix } from '@/lib/types'
import { ShieldCheck } from 'lucide-react'

interface ConfidenceMatrixProps {
  matrix?: {
    dataQuality: string
    signalClarity: string
    marketStructure: string
  }
}

export function ConfidenceMatrix({ matrix }: ConfidenceMatrixProps) {
  const currentMatrix = matrix || {
    dataQuality: 'Baik',
    signalClarity: 'Tinggi',
    marketStructure: 'Terdefinisi',
  }

  const items = [
    {
      metric: 'Kualitas data',
      status: currentMatrix.dataQuality,
      desc: 'Kelengkapan dan latensi data tick dan indikator',
      tone: 'text-emerald-400',
    },
    {
      metric: 'Kejelasan sinyal',
      status: currentMatrix.signalClarity,
      desc: 'Kesesuaian arah antara sinyal tren dan momentum',
      tone: currentMatrix.signalClarity === 'Tinggi' ? 'text-emerald-400' : 'text-[#22d3ee]',
    },
    {
      metric: 'Struktur pasar',
      status: currentMatrix.marketStructure,
      desc: 'Kejelasan batas level support dan resistance',
      tone: 'text-[#e7edf2]',
    },
  ]

  return (
    <div className="flex h-full flex-col border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3 min-h-[32px]">
        <div className="flex items-center gap-2">
          <ShieldCheck size={15} className="text-[var(--cyan)] shrink-0" />
          <h3 className="m-0 font-mono text-sm font-medium text-[#e7edf2] leading-none">
            Konteks analisis
          </h3>
        </div>
        <span className="font-mono text-[10px] text-[#556470] leading-none">
          AUDIT SISTEM
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {items.map((it) => (
          <div
            key={it.metric}
            className="border border-white/5 bg-[#10151b] p-3 font-mono text-xs"
          >
            <div className="text-[10px] uppercase text-[#697987]">
              {it.metric}
            </div>
            <div className={`mt-1 text-sm font-medium ${it.tone}`}>
              {it.status}
            </div>
            <p className="mt-1 text-[10px] text-[#5a6a77] leading-tight font-sans">
              {it.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
