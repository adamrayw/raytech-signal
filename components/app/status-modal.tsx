'use client'

import { X, Activity, RefreshCw } from 'lucide-react'
import { useState } from 'react'

interface StatusModalProps {
  isOpen: boolean
  onClose: () => void
}

export function StatusModal({ isOpen, onClose }: StatusModalProps) {
  const [rechecking, setRechecking] = useState(false)

  if (!isOpen) return null

  const handleRefresh = () => {
    setRechecking(true)
    setTimeout(() => {
      setRechecking(false)
    }, 600)
  }

  const nodes = [
    {
      name: 'MESIN INFERENSI SIGNAL',
      region: 'ap-southeast-3 (Jakarta)',
      latency: '24ms',
      status: 'Operasional',
      uptime: '99,98%',
    },
    {
      name: 'ALIRAN DATA PASAR IDX',
      region: 'Feed Bursa Jakarta',
      latency: '18ms',
      status: 'Feed Demo Aktif',
      uptime: '100,0%',
    },
    {
      name: 'KOMPUTASI INDIKATOR TEKNIKAL',
      region: 'Kluster Edge Worker',
      latency: '9ms',
      status: 'Operasional',
      uptime: '99,99%',
    },
    {
      name: 'ADAPTOR PENALARAN STRUKTURAL',
      region: 'Gerbang Model AI',
      latency: '62ms',
      status: 'Operasional',
      uptime: '99,94%',
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-xl border border-[var(--line)] bg-[#0d1117] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2 w-2 rounded-full bg-[var(--cyan)] shadow-[0_0_8px_var(--cyan)]" />
            <div>
              <div className="font-mono text-[10px] tracking-wider text-[var(--cyan)]">
                TELEMETRI SISTEM
              </div>
              <h2 className="font-mono text-base font-medium tracking-tight text-[#e7edf2]">
                Status infrastruktur
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center text-[#73828d] transition-colors hover:text-white"
            aria-label="Tutup modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between border border-white/5 bg-[#10151b] px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <Activity size={14} className="text-[var(--cyan)]" />
              <span className="font-mono text-xs text-[#cad5df]">
                Kondisi operasional menyeluruh
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              SEMUA SISTEM OPTIMAL
            </span>
          </div>

          <div className="space-y-2">
            {nodes.map((node) => (
              <div
                key={node.name}
                className="border border-white/5 bg-[#0a0e13] p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-medium text-[#dce5ed]">
                    {node.name}
                  </span>
                  <span className="font-mono text-[10px] text-emerald-400">
                    {node.status}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[#697884]">
                  <span>{node.region}</span>
                  <div className="flex items-center gap-3">
                    <span>Latensi: {node.latency}</span>
                    <span>Uptime: {node.uptime}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--line)] pt-3 text-[11px] text-[#62717d]">
            <span className="font-mono text-[10px]">
              ID Sesi: SIG-7749-ID-PROD
            </span>
            <button
              onClick={handleRefresh}
              className="flex items-center gap-1.5 font-mono text-[10px] text-[#8e9ca8] hover:text-[var(--cyan)]"
            >
              <RefreshCw
                size={11}
                className={rechecking ? 'animate-spin text-[var(--cyan)]' : ''}
              />
              {rechecking ? 'Memeriksa ping...' : 'Cek ulang node'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
