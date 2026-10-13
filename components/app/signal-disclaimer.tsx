'use client'

import { Info } from 'lucide-react'

export function SignalDisclaimer() {
  return (
    <div className="border border-[var(--line)] bg-[#090d12] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Info size={15} className="text-[#647482] mt-0.5 shrink-0" />
        <div className="space-y-1.5 font-mono text-[11px] text-[#71808e] leading-relaxed">
          <div className="font-semibold text-[#8b9aa6] uppercase tracking-wider text-[10px]">
            Informasi penting
          </div>
          <p>
            Raytech Signal menyediakan analisis dan informasi pasar, bukan saran investasi. Selalu lakukan riset sendiri sebelum mengambil keputusan investasi.
          </p>
          <p className="text-[#596875]">
            Data yang ditampilkan saat ini masih berupa data demo.
          </p>
        </div>
      </div>
    </div>
  )
}
