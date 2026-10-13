import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Sparkles, Activity, ShieldCheck, Database } from 'lucide-react'
import { AppShell } from '@/components/app/app-shell'
import { QuickStockSearch } from '@/components/app/quick-stock-search'
import { RecentlyViewed } from '@/components/app/recently-viewed'

export const metadata: Metadata = {
  title: 'Raytech Signal — Ringkasan Pasar',
  description: 'Ruang kerja intelijen saham & pasar berbasis AI untuk saham IDX.',
}

export default function AppPage() {
  const benchmarkStocks = [
    {
      symbol: 'BBCA',
      name: 'Bank Central Asia Tbk.',
      sector: 'Perbankan Swasta',
      role: 'Kapitalisasi Pasar #1',
    },
    {
      symbol: 'BBRI',
      name: 'Bank Rakyat Indonesia Tbk.',
      sector: 'Perbankan BUMN',
      role: 'Fokus Mikro & UMKM',
    },
    {
      symbol: 'BMRI',
      name: 'Bank Mandiri Tbk.',
      sector: 'Perbankan BUMN',
      role: 'Korporasi & Grosir',
    },
    {
      symbol: 'TLKM',
      name: 'Telkom Indonesia Tbk.',
      sector: 'Telekomunikasi',
      role: 'Infrastruktur Digital',
    },
    {
      symbol: 'ASII',
      name: 'Astra International Tbk.',
      sector: 'Konglomerasi / Otomotif',
      role: 'Barometer Konsumsi',
    },
  ]

  return (
    <AppShell breadcrumb={['Signal', 'Ringkasan']}>
      <div className="space-y-6">
        {/* Workspace Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-[var(--line)] pb-4">
          <div>
            <div className="font-mono text-[10px] tracking-wider text-[#637381]">
              SESI // AD-491-ID
            </div>
            <h1 className="mt-1 font-mono text-xl sm:text-2xl font-light tracking-tight text-[#f0f6fc]">
              Selamat sore, Adam.
            </h1>
            <p className="mt-1 font-mono text-xs text-[#71808e]">
              Ringkasan pasar · IDX · Raytech Signal API Production
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="border border-white/10 bg-[#0d1117] px-2.5 py-1 text-[11px] text-[#8696a4]">
              Feed: IDX Edge via Raytech
            </span>
            <span className="border border-[var(--cyan)]/25 bg-[var(--cyan)]/5 px-2.5 py-1 text-[11px] text-[var(--cyan)]">
              API Online
            </span>
          </div>
        </div>

        {/* 1. Main Search Section (Real API backed) */}
        <section aria-label="Pencarian saham">
          <QuickStockSearch />
        </section>

        {/* 2. Benchmark Securities Queue */}
        <section aria-label="Saham acuan utama">
          <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-b border-[var(--line)] pb-3">
              <div>
                <span className="font-mono text-[10px] tracking-wider text-[var(--cyan)]">
                  SEMUA SEKTOR IDX TERSEDIA
                </span>
                <h3 className="font-mono text-sm font-medium text-[#e7edf2]">
                  Saham acuan untuk dianalisis
                </h3>
              </div>
              <p className="font-mono text-[11px] text-[#6a7985]">
                Pilih atau cari kode saham apa pun untuk memuat data live dari API
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {benchmarkStocks.map((stock) => (
                <Link
                  key={stock.symbol}
                  href={`/analyze/${stock.symbol}`}
                  className="group flex flex-col justify-between border border-white/5 bg-[#10151b] p-3.5 transition-colors hover:border-[var(--line)] hover:bg-[#131920]"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-mono text-base font-semibold text-[#f0f6fc] group-hover:text-[var(--cyan)] transition-colors">
                        {stock.symbol}
                      </div>
                      <div className="font-mono text-xs text-[#788896]">
                        {stock.name}
                      </div>
                    </div>
                    <span className="border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-[#6a7a88]">
                      IDX
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2 font-mono text-[10px] text-[#5e6e7c]">
                    <span>{stock.role}</span>
                    <span className="flex items-center gap-1 text-[var(--cyan)] group-hover:translate-x-0.5 transition-transform">
                      Buka <ArrowRight size={11} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Recently Viewed Stocks (localStorage backed) */}
        <section aria-label="Terakhir dilihat">
          <RecentlyViewed />
        </section>

        {/* 4. Methodology / Capability Banner */}
        <section aria-label="Informasi kapabilitas">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
            <div className="border border-white/5 bg-[#0d1117] p-3.5">
              <div className="flex items-center gap-2 text-[var(--cyan)] mb-1.5">
                <Database size={13} />
                <span className="text-[10px] tracking-wider uppercase">Data Pasar Terverifikasi</span>
              </div>
              <p className="text-[11px] text-[#7d8d9a] leading-relaxed">
                Data harga, volume, dan transaksi asing diambil langsung dari Bursa Efek Indonesia tanpa modifikasi.
              </p>
            </div>
            <div className="border border-white/5 bg-[#0d1117] p-3.5">
              <div className="flex items-center gap-2 text-emerald-400 mb-1.5">
                <Activity size={13} />
                <span className="text-[10px] tracking-wider uppercase">Indikator Deterministik</span>
              </div>
              <p className="text-[11px] text-[#7d8d9a] leading-relaxed">
                RSI 14, EMA 20, EMA 50, dan rasio volume dihitung secara matematis melalui mesin kalkulasi data.
              </p>
            </div>
            <div className="border border-white/5 bg-[#0d1117] p-3.5">
              <div className="flex items-center gap-2 text-[#e2ecf4] mb-1.5">
                <ShieldCheck size={13} />
                <span className="text-[10px] tracking-wider uppercase">Analisis Tanpa Spekulasi</span>
              </div>
              <p className="text-[11px] text-[#7d8d9a] leading-relaxed">
                Menyajikan skenario bersyarat dan level penting objektif, bukan rekomendasi beli atau jual.
              </p>
            </div>
          </div>
        </section>

        {/* Technical Footer Note */}
        <footer className="border-t border-[var(--line)] pt-4 font-mono text-[11px] text-[#55636f] flex flex-col sm:flex-row justify-between gap-2">
          <span>RAYTECH / SIGNAL · INTELIJEN PASAR &amp; SAHAM BERBASIS AI</span>
          <span>DATA IDX LANGSUNG · BUKAN SARAN INVESTASI</span>
        </footer>
      </div>
    </AppShell>
  )
}
