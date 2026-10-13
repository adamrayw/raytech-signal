'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, Copy, Check, Code } from 'lucide-react'

interface StructuredDataProps {
  payload: Record<string, unknown>
  symbol: string
}

export function StructuredData({ payload }: StructuredDataProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const jsonString = JSON.stringify(payload, null, 2)

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(jsonString)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="border border-[var(--line)] bg-[#0d1117]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between p-4 text-left font-mono text-xs transition-colors hover:bg-white/5"
      >
        <div className="flex items-center gap-2.5">
          <Code size={14} className="text-[var(--cyan)]" />
          <span className="font-medium text-[#e2edf6]">
            Lihat data terstruktur
          </span>
          <span className="border border-white/10 bg-white/5 px-1.5 py-0.5 text-[9px] text-[#697987]">
            PAYLOAD JSON
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-[#556470]">
            {isOpen ? 'Tutup' : 'Buka'}
          </span>
          {isOpen ? <ChevronDown size={14} className="text-[#647482]" /> : <ChevronRight size={14} className="text-[#647482]" />}
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-[var(--line)] bg-[#090c10] p-4">
          <div className="flex items-center justify-between pb-2 font-mono text-[10px] text-[#556470]">
            <span>VERIFIKASI DATA // SKEMA V1</span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 border border-white/10 px-2 py-0.5 text-[#8898a6] hover:border-[var(--cyan)] hover:text-[var(--cyan)] transition-colors"
            >
              {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
              <span>{copied ? 'Tersalin' : 'Salin JSON'}</span>
            </button>
          </div>
          <pre className="mt-2 overflow-x-auto rounded-none border border-white/5 bg-[#07090c] p-3 font-mono text-xs leading-relaxed text-[#94a2af]">
            <code>{jsonString}</code>
          </pre>
        </div>
      )}
    </div>
  )
}
