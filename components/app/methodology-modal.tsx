'use client'

import { X, ChevronRight, Layers, Cpu, ShieldCheck, Sparkles, Database } from 'lucide-react'

interface MethodologyModalProps {
  isOpen: boolean
  onClose: () => void
}

export function MethodologyModal({ isOpen, onClose }: MethodologyModalProps) {
  if (!isOpen) return null

  const steps = [
    {
      num: '01',
      title: 'INGESTI DATA PASAR',
      icon: Database,
      desc: 'Data harga, volume, dan antrean transaksi diambil langsung dari feed bursa tanpa modifikasi.',
    },
    {
      num: '02',
      title: 'MESIN INDIKATOR DETERMINISTIK',
      icon: Cpu,
      desc: 'Indikator teknikal (EMA 20/50, RSI 14, rasio volume, pivot) dihitung secara deterministik melalui kode sistem.',
    },
    {
      num: '03',
      title: 'EKSTRAKSI STRUKTUR PASAR',
      icon: Layers,
      desc: 'Arah tren, jarak support/resistance, dan momentum dirangkum dalam format data terstruktur.',
    },
    {
      num: '04',
      title: 'INTERPRETASI AI TERKONTROL',
      icon: Sparkles,
      desc: 'Model bahasa menafsirkan data terstruktur tanpa berspekulasi atau mengubah angka acuan.',
    },
    {
      num: '05',
      title: 'SINTESIS SKENARIO & RISIKO',
      icon: ShieldCheck,
      desc: 'Menghasilkan skenario bersyarat (bullish, netral, bearish) serta faktor risiko, bukan ramalan pasti.',
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl border border-[var(--line)] bg-[#0d1117] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)]">
                SPESIFIKASI RAYTECH / SIGNAL
              </span>
              <span className="font-mono text-[9px] text-[#63727d]">V1.0.4</span>
            </div>
            <h2 className="mt-1 font-mono text-base font-medium tracking-tight text-[#e7edf2]">
              Metodologi intelijen pasar
            </h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center text-[#73828d] transition-colors hover:text-white"
            aria-label="Tutup modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-4 space-y-3 max-h-[65vh] overflow-y-auto pr-1">
          <p className="text-xs leading-relaxed text-[#8f9ba6]">
            Raytech Signal memisahkan perhitungan matematis data pasar dari interpretasi bahasa. AI hanya bertindak sebagai lapisan analisis di atas data keuangan yang terstruktur.
          </p>

          <div className="space-y-2.5 pt-2">
            {steps.map((s) => {
              const Icon = s.icon
              return (
                <div
                  key={s.num}
                  className="flex items-start gap-3 border border-white/5 bg-[#10151b] p-3 transition-colors hover:border-[var(--line)]"
                >
                  <span className="font-mono text-[11px] font-semibold text-[var(--cyan)]">
                    {s.num}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Icon size={12} className="text-[#64727d]" />
                      <h4 className="font-mono text-[11px] font-medium tracking-wider text-[#d3dce3]">
                        {s.title}
                      </h4>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#84919d]">
                      {s.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="border border-white/5 bg-[#090c10] p-3 text-[11px] text-[#697782]">
            <span className="font-mono text-[10px] text-[var(--cyan)]">PRINSIP UTAMA: </span>
            Bukan saran finansial, tanpa rekomendasi beli/jual, dan tanpa ramalan pasti. Pasar bergerak secara probabilistik.
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end border-t border-[var(--line)] pt-3">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 border border-white/10 px-3 py-1.5 font-mono text-xs text-[#a0adb8] transition-colors hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          >
            Mengerti <ChevronRight size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}
