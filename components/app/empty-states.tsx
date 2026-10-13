'use client'

import Link from 'next/link'
import { AlertCircle, ArrowLeft, RefreshCw, WifiOff } from 'lucide-react'

interface StockNotFoundProps {
  symbol: string
}

export function StockNotFound({ symbol }: StockNotFoundProps) {
  const suggestions = ['BBCA', 'BBRI', 'BMRI', 'TLKM', 'ASII', 'GOTO', 'UNVR']

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-8 text-center max-w-xl mx-auto my-12">
      <div className="mx-auto flex h-10 w-10 items-center justify-center border border-white/10 bg-[#10151b] text-[#697987]">
        <AlertCircle size={20} className="text-[#e5a842]" />
      </div>

      <div className="mt-4 font-mono text-[10px] tracking-widest text-[#697987] uppercase">
        SAHAM // TIDAK DITEMUKAN
      </div>
      <h2 className="mt-1 font-mono text-xl font-light text-[#f0f6fc]">
        Data saham &quot;{symbol}&quot; belum tersedia
      </h2>
      <p className="mt-2 text-xs text-[#7d8d9a] leading-relaxed max-w-md mx-auto">
        Pastikan kode saham (ticker) terdaftar di Bursa Efek Indonesia (IDX). Anda juga dapat memilih salah satu saham acuan di bawah.
      </p>

      <div className="mt-6 border-t border-[var(--line)] pt-5">
        <span className="font-mono text-[10px] text-[#5c6c79] block mb-2">
          Pilihan saham IDX yang tersedia:
        </span>
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((ticker) => (
            <Link
              key={ticker}
              href={`/analyze/${ticker}`}
              className="border border-white/10 bg-[#10151b] px-2.5 py-1 font-mono text-xs text-[#9aa8b5] hover:border-[var(--cyan)] hover:text-[var(--cyan)] transition-colors"
            >
              {ticker}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <Link
          href="/app"
          className="flex items-center gap-1.5 border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-xs text-[#a0adb8] hover:text-white transition-colors"
        >
          <ArrowLeft size={13} /> Kembali ke ringkasan
        </Link>
      </div>
    </div>
  )
}

interface StockErrorStateProps {
  symbol: string
  message?: string
  status?: number
  onRetry?: () => void
}

export function StockErrorState({ symbol, message, status, onRetry }: StockErrorStateProps) {
  let displayMessage = message || 'Gagal memuat data saham.'
  let displayTitle = 'Terjadi kendala saat mengambil data'

  if (status === 503) {
    displayTitle = 'Layanan data pasar sedang sibuk'
    displayMessage = 'Layanan data pasar sedang tidak tersedia. Coba beberapa saat lagi.'
  } else if (status === 404) {
    displayTitle = 'Data saham belum tersedia'
    displayMessage = `Data saham ${symbol} tidak ditemukan di server Raytech Signal.`
  } else if (!message && (!status || status === 0)) {
    displayTitle = 'Gagal terhubung'
    displayMessage = 'Gagal terhubung ke Raytech Signal API. Periksa koneksi internet Anda.'
  }

  return (
    <div className="border border-[var(--line)] bg-[#0d1117] p-8 text-center max-w-xl mx-auto my-12">
      <div className="mx-auto flex h-10 w-10 items-center justify-center border border-red-500/20 bg-red-950/20 text-red-400">
        {status === 0 ? <WifiOff size={20} /> : <AlertCircle size={20} />}
      </div>

      <div className="mt-4 font-mono text-[10px] tracking-widest text-[#e06c75] uppercase">
        {status ? `STATUS KODE // HTTP ${status}` : 'KONEKSI // GAGAL'}
      </div>
      <h2 className="mt-1 font-mono text-xl font-light text-[#f0f6fc]">
        {displayTitle}
      </h2>
      <p className="mt-2 text-xs text-[#8c9ca9] leading-relaxed max-w-md mx-auto">
        {displayMessage}
      </p>

      <div className="mt-6 flex items-center justify-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1.5 border border-[var(--cyan)] bg-[var(--cyan)]/10 px-3.5 py-1.5 font-mono text-xs text-[var(--cyan)] hover:bg-[var(--cyan)] hover:text-black transition-colors"
          >
            <RefreshCw size={12} /> Coba lagi
          </button>
        )}
        <Link
          href="/app"
          className="flex items-center gap-1.5 border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-xs text-[#a0adb8] hover:text-white transition-colors"
        >
          <ArrowLeft size={13} /> Kembali ke ringkasan
        </Link>
      </div>
    </div>
  )
}

