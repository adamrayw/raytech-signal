'use client'

import Link from 'next/link'
import { Clock, ArrowRight } from 'lucide-react'
import { MOCK_RECENT_ANALYSIS } from '@/lib/mock-stocks'

export function RecentAnalysis() {
  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
        <div>
          <span className="font-mono text-[10px] tracking-wider text-[#606f7d]">
            CATATAN SESI
          </span>
          <h3 className="font-mono text-sm font-medium text-[#e7edf2]">
            Analisis terbaru
          </h3>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#697886]">
          <Clock size={12} />
          <span>HARI INI</span>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[var(--line)] text-[10px] text-[#5d6c79]">
              <th className="py-2 pr-4 font-normal">KODE / NAMA</th>
              <th className="py-2 px-4 font-normal">STRUKTUR</th>
              <th className="py-2 px-4 font-normal">HARGA</th>
              <th className="py-2 px-4 font-normal">PERUBAHAN</th>
              <th className="py-2 px-4 font-normal text-right">WAKTU</th>
              <th className="py-2 pl-4 font-normal text-right">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {MOCK_RECENT_ANALYSIS.map((item) => {
              const biasColor =
                item.bias === 'Bullish'
                  ? 'text-emerald-400'
                  : item.bias === 'Bearish'
                  ? 'text-[#ef7979]'
                  : 'text-[#9aa7b2]'

              return (
                <tr
                  key={item.symbol}
                  className="transition-colors hover:bg-white/5 group"
                >
                  <td className="py-2.5 pr-4">
                    <Link
                      href={`/analyze/${item.symbol}`}
                      className="flex items-center gap-2 group-hover:text-[var(--cyan)]"
                    >
                      <span className="font-semibold text-[#f0f6fc]">
                        {item.symbol}
                      </span>
                      <span className="text-[11px] text-[#6e7e8c]">
                        {item.name}
                      </span>
                    </Link>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={`text-[11px] ${biasColor}`}>
                      {item.bias}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-[#cbd5e1]">
                    {item.price.toLocaleString('id-ID')}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={
                        item.changePercent >= 0
                          ? 'text-emerald-400'
                          : 'text-[#ef7979]'
                      }
                    >
                      {item.changePercent >= 0 ? '+' : ''}
                      {item.changePercent.toFixed(2).replace('.', ',')}%
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right text-[11px] text-[#677785]">
                    {item.time} WIB
                  </td>
                  <td className="py-2.5 pl-4 text-right">
                    <Link
                      href={`/analyze/${item.symbol}`}
                      className="inline-flex items-center gap-1 text-[11px] text-[#697987] hover:text-[var(--cyan)]"
                    >
                      Lihat <ArrowRight size={11} />
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
