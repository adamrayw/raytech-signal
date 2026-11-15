'use client'

import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Menu,
  X,
  Radio,
  Sparkles,
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { LivePriceMarquee } from '@/components/live-price-marquee'
import {
  LANDING_SAMPLE,
  formatSamplePercent,
  formatSamplePrice,
  formatSampleQuantity,
  formatSampleRupiah,
} from '@/lib/landing-sample-data'

/**
 * Lightweight, single-fire IntersectionObserver hook for subtle scroll reveals.
 * Does not replay when scrolling up and down, preventing distracting animation loops.
 */
function useInView(threshold = 0.12) {
  const [inView, setInView] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])

  return [ref, inView] as const
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="section-label">{children}</p>
}

function SignalNavbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--line)] bg-[#080a0d]/90 backdrop-blur-md transition-all">
      <div className="site-header">
      <Link className="brand" href="/">
        <span>RAYTECH</span>
        <b>/</b>
        <strong>SIGNAL</strong>
      </Link>
      <nav className={open ? 'nav-links is-open' : 'nav-links'}>
        <a href="#features" onClick={() => setOpen(false)}>
          Fitur
        </a>
        <a href="#preview" onClick={() => setOpen(false)}>
          Contoh
        </a>
        <a href="#ai" onClick={() => setOpen(false)}>
          Signal AI
        </a>
        <a href="#methodology" onClick={() => setOpen(false)}>
          Metodologi
        </a>
        <a href="#alerts" onClick={() => setOpen(false)}>
          Alert
        </a>
      </nav>
      <div className="nav-actions">
        <span className="beta-dot">
          <i /> BETA
        </span>
        <a
          className="raytech-link"
          href="https://raytech.cloud"
          target="_blank"
          rel="noreferrer"
        >
          Raytech <ArrowUpRight size={13} />
        </a>
        <Link className="nav-cta group" href="/app">
          <span>Buka Signal</span>
          <ChevronRight size={14} className="transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </div>
      <button
        className="menu-button"
        aria-label={open ? 'Tutup menu' : 'Buka menu'}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      </div>
    </header>
  )
}

function HeroMarketCard() {
  const { stock } = LANDING_SAMPLE

  return (
    <div className="market-preview panel-grid font-mono">
      {/* Topline status */}
      <div className="preview-topline">
        <span className="flex items-center gap-1.5 text-[#5e6a74]">
          CONTOH TAMPILAN // {stock.symbol}
        </span>
        <span className="text-[#64727d]">{LANDING_SAMPLE.freshnessLabel}</span>
      </div>

      {/* Quote Head */}
      <div className="quote-head">
        <div>
          <span className="symbol text-[#f0f6fc]">{stock.symbol}</span>
          <span className="company text-[#7f8f9e]">{stock.name}</span>
        </div>
        <div className="price">
          <strong className="text-[#ffffff]">{formatSamplePrice(stock.price)}</strong>
          <span className="text-[var(--cyan)] font-mono text-sm">
            {formatSamplePercent(stock.changePercent)}
          </span>
        </div>
      </div>

      {/* Minimalistic illustrative chart with draw-on-reveal */}
      <div className="chart-wrap">
        <svg viewBox="0 0 600 170" role="img" aria-label="Illustrative BBCA price chart">
          <path className="chart-grid" d="M0 25H600M0 70H600M0 115H600M0 160H600" />
          <path
            className="chart-line motion-chart-line"
            d="M0 135 C30 138 50 115 80 120 S130 95 160 105 S210 75 240 90 S290 95 320 70 S370 80 400 55 S450 75 480 50 S530 40 560 45 S585 30 600 32"
          />
          <circle className="chart-dot" cx="600" cy="32" r="4" />
        </svg>
        <div className="chart-axis text-[10px] text-[#4f5a64]">
          <span>09:00</span>
          <span>11:00</span>
          <span>13:30</span>
          <span>15:00</span>
        </div>
      </div>

      {/* Key Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-t border-b border-[var(--line)] my-3 text-xs">
        <div>
          <span className="text-[9px] text-[#5d6973] block">TREND</span>
          <b className="text-[var(--cyan)] font-normal">BULLISH</b>
                    <small className="block text-[8px] leading-tight text-[#697987]">Bukan rekomendasi investasi</small>
        </div>
        <div>
          <span className="text-[9px] text-[#5d6973] block">RSI 14</span>
          <b className="text-[#d7e2ec] font-normal">{stock.rsi14}</b>
        </div>
        <div>
          <span className="text-[9px] text-[#5d6973] block">SUPPORT</span>
          <b className="text-[#d7e2ec] font-normal">{formatSamplePrice(stock.support)}</b>
        </div>
        <div>
          <span className="text-[9px] text-[#5d6973] block">RESISTANCE</span>
          <b className="text-[#d7e2ec] font-normal">{formatSamplePrice(stock.resistance)}</b>
        </div>
      </div>

      {/* Broker & Foreign Flow Snapshot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] pb-3 border-b border-[var(--line)]">
        <div className="bg-[#0b0f14] p-2 border border-white/5 transition-colors hover:border-[#354350]">
          <span className="text-[9px] text-[#607180] block uppercase tracking-wider">
            Broker Accumulation
          </span>
          <div className="text-[#cad5e0] mt-0.5">
            Top Buyer: <span className="text-[var(--cyan)]">{stock.topBuyer.code}</span>{' '}
                        ({formatSampleRupiah(stock.topBuyer.netValue)}) @ {formatSamplePrice(stock.topBuyer.averagePrice)}
          </div>
        </div>
        <div className="bg-[#0b0f14] p-2 border border-white/5 transition-colors hover:border-[#354350]">
          <span className="text-[9px] text-[#607180] block uppercase tracking-wider">
            Foreign Flow
          </span>
          <div className="text-emerald-400 mt-0.5 font-medium">
            Net Buy Asing {formatSampleRupiah(stock.netForeign)}
          </div>
        </div>
      </div>

      {/* AI Insight Badge */}
      <div className="insight pt-3">
        <span className="section-kicker flex items-center gap-1.5 text-[10px] text-[var(--cyan)]">
          <Radio size={12} />
          RAYTECH SIGNAL AI
        </span>
        <p className="text-[#9cb0be] text-xs leading-relaxed mt-1 mb-0">
          Harga contoh berada di atas EMA 20 dan EMA 50, dengan RSI 14 sebesar {stock.rsi14}. Level support contoh berada di {formatSamplePrice(stock.support)} dan resistance di {formatSamplePrice(stock.resistance)}.
        </p>
      </div>
    </div>
  )
}

export function SignalLanding() {
  const { stock } = LANDING_SAMPLE
  const watchlistNames: Record<string, string> = {
    BBCA: 'Bank Central Asia',
    BMRI: 'Bank Mandiri',
    TLKM: 'Telkom Indonesia',
    ASII: 'Astra International',
  }

  // Intersection observers for single-trigger scroll reveals
  const [featuresRef, featuresInView] = useInView()
  const [previewRef, previewInView] = useInView()
  const [aiRef, aiInView] = useInView()
  const [alertsRef, alertsInView] = useInView()
  const [ctaRef, ctaInView] = useInView()

  const coreFeatures = [
    {
      num: '01',
      title: 'Market Overview',
      desc: 'Pantau market movers, harga, perubahan, dan kondisi pasar dalam satu tampilan.',
      tag: 'MARKET',
    },
    {
      num: '02',
      title: 'Technical Analysis',
      desc: 'Trend, momentum, RSI, EMA, volume, support, resistance, dan risk context.',
      tag: 'INDICATORS',
    },
    {
      num: '03',
      title: 'Broker Flow',
      desc: 'Lihat akumulasi dan distribusi broker, average transaction price, serta historical broker accumulation.',
      tag: 'ACCUMULATION',
    },
    {
      num: '04',
      title: 'Foreign Flow',
      desc: 'Pantau aktivitas beli dan jual asing serta net foreign sebagai konteks aliran dana.',
      tag: 'MONEY FLOW',
    },
    {
      num: '05',
      title: 'Raytech Signal AI',
      desc: 'AI yang memahami saham aktif dan menjawab berdasarkan data aktual Raytech Signal.',
      tag: 'CONTEXT AI',
    },
    {
      num: '06',
      title: 'Smart Alerts',
      desc: 'Buat alert harga, RSI, support, atau resistance dan dapatkan notifikasi saat kondisi terpenuhi.',
      tag: 'NOTIFICATIONS',
    },
  ]

  return (
    <main id="top" className="bg-[#080a0d] text-[#e7edf2] selection:bg-[var(--cyan)]/20 overflow-x-hidden">
      {/* 00 Navigation & Live Marquee */}
      <SignalNavbar />
      <LivePriceMarquee />

      {/* ==================================================
          01 HERO (Staggered Reveal on page mount)
          ================================================== */}
      <section className="hero shell" id="product">
        <div className="hero-copy">
          {/* 1. Eyebrow */}
          <div className="motion-fade-up" style={{ animationDelay: '0ms' }}>
            <SectionLabel>
              RAYTECH / SIGNAL <span>BETA</span>
            </SectionLabel>
          </div>

          {/* 2. Headline */}
          <div className="motion-fade-up" style={{ animationDelay: '80ms' }}>
            <h1>
              Market intelligence,
              <br />
              <em>without the noise.</em>
            </h1>
          </div>

          {/* 3. Subheadline & Body */}
          <div className="motion-fade-up" style={{ animationDelay: '160ms' }}>
            <p className="hero-sub font-mono text-base text-[#c8d4df] mt-6 mb-3">
              Analisis pasar saham Indonesia berbasis data, teknikal, broker flow, foreign flow, dan AI kontekstual.
            </p>

            <p className="hero-body max-w-lg text-sm text-[#8493a1] leading-relaxed mb-8">
              Raytech Signal menyatukan struktur harga objektif, kalkulasi indikator matematis, dan kecerdasan buatan dalam satu workspace terfokus untuk saham IDX.
            </p>
          </div>

          {/* 4. CTA Actions */}
          <div className="motion-fade-up" style={{ animationDelay: '240ms' }}>
            <div className="hero-actions flex items-center gap-5 mt-7">
              <Link className="primary-link text-xs inline-flex group" href="/app">
                <span>Buka Signal</span>
                <ChevronRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <a className="secondary-link text-xs group" href="#features">
                <span>Lihat Fitur</span>
              </a>
            </div>

            <small className="hero-note text-[#58636d] font-mono text-[11px] mt-6 block">
              Gratis selama beta. Analisis dapat dibuka tanpa akun. Akun Google diperlukan untuk menyimpan watchlist dan alert.
            </small>
          </div>
        </div>

        {/* 5. Product Preview Card */}
        <div className="motion-fade-up" style={{ animationDelay: '320ms' }}>
          <HeroMarketCard />
        </div>
      </section>

      {/* ==================================================
          02 CORE FEATURES (Scroll Reveal + Feature Hover)
          ================================================== */}
      <section
        ref={featuresRef}
        className={`features shell scroll-mt-24 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          featuresInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
        id="features"
      >
        <div className="section-heading mb-12">
          <SectionLabel>
            KAPABILITAS UTAMA <span>01</span>
          </SectionLabel>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="text-3xl md:text-5xl font-normal text-[#eafcff] tracking-tight">
              Semua konteks yang dibutuhkan
              <br />
              <em className="text-[#8896a2]">untuk membaca pasar.</em>
            </h2>
            <p className="max-w-xs text-xs text-[#7d8d9c] font-mono leading-relaxed">
              Enam fondasi analitik untuk memahami konteks pergerakan saham IDX secara komprehensif.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-[var(--line)]">
          {coreFeatures.map((item) => (
            <article
              key={item.num}
              className="group min-h-[220px] p-6 border-r border-b border-[var(--line)] bg-[#0a0e13]/60 relative flex flex-col justify-between hover:bg-[#0d1218] hover:border-[#354350] transition-all duration-200"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] text-[#62717d]">
                  <span className="text-[var(--cyan)] font-semibold transition-all duration-200 group-hover:text-cyan-300 group-hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
                    {item.num}
                  </span>
                  <span className="border border-white/5 bg-white/5 px-1.5 py-0.5 tracking-wider transition-colors duration-200 group-hover:border-white/10 group-hover:bg-white/10">
                    {item.tag}
                  </span>
                </div>
                <h3 className="text-lg font-normal text-[#f0f6fc] mt-5 mb-2.5 font-mono transition-transform duration-200 group-hover:translate-x-1">
                  {item.title}
                </h3>
                <p className="text-xs text-[#8a99a7] leading-relaxed transition-colors duration-200 group-hover:text-[#9fb0bf]">
                  {item.desc}
                </p>
              </div>

              <div className="pt-4 mt-2 border-t border-white/5 flex items-center justify-between font-mono text-[10px] text-[#556472] transition-colors duration-200 group-hover:border-white/10">
                <span>IDX CONTEXT</span>
                <span className="text-[var(--cyan)] opacity-70 group-hover:opacity-100 transition-opacity">
                  AKTIF
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ==================================================
          03 PRODUCT PREVIEW (Scroll Reveal + Chart Draw)
          ================================================== */}
      <section
        ref={previewRef}
        className={`dashboard-section shell scroll-mt-24 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          previewInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
        id="preview"
      >
        <div className="section-heading mb-10">
          <SectionLabel>
            RUANG KERJA ANALISIS <span>02</span>
          </SectionLabel>
          <h2 className="text-3xl md:text-5xl font-normal text-[#eafcff] tracking-tight">
            Satu saham.
            <br />
            <em className="text-[#8896a2]">Konteks lengkap.</em>
          </h2>
          <p className="hero-body max-w-2xl text-sm text-[#8c9ca9] mt-4 leading-relaxed">
            Pergerakan harga, struktur teknikal, aktivitas broker, aliran dana asing, dan analisis AI dalam satu ruang kerja.
          </p>
        </div>

        {/* Large Product Workspace Mockup */}
        <div className="border border-[var(--line)] bg-[#0d1117] p-4 sm:p-6 lg:p-7 shadow-2xl font-mono">
          {/* Top Bar inside mockup */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
            <div className="flex items-center gap-3">
              <span className="text-xl sm:text-2xl font-bold text-[#ffffff] tracking-wider">
                {stock.symbol}
              </span>
              <span className="text-xs text-[#7d8e9e] font-sans">
                {stock.name}
              </span>
              <span className="border border-white/10 bg-white/5 px-1.5 py-0.5 text-[9px] text-[#697a88]">
                IDX
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-base text-[#ffffff]">Rp{formatSamplePrice(stock.price)}</span>
              <span className="text-[var(--cyan)] text-xs">{formatSamplePercent(stock.changePercent)}</span>
              <span className="text-[10px] text-[#5b6a77] ml-2 hidden sm:inline">
                Vol: {formatSampleQuantity(stock.volume)}
              </span>
            </div>
          </div>

          {/* Main Grid: Left Chart/Metrics + Right Flows & AI */}
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Col: Chart & Technical Structure (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Chart container */}
              <div className="border border-white/5 bg-[#0a0e13] p-4">
                <div className="flex items-center justify-between text-[10px] text-[#697987] mb-3">
                  <span className="text-[#d4e1ec]">PERGERAKAN HARGA &amp; EMA 20/50</span>
                  <div className="flex gap-2">
                    <span className="text-[var(--cyan)] font-semibold">1D</span>
                    <span>1W</span>
                    <span>1M</span>
                    <span>1Y</span>
                  </div>
                </div>

                <svg viewBox="0 0 650 160" className="w-full h-36">
                  <path stroke="#ffffff0a" strokeWidth="1" d="M0 20H650M0 60H650M0 100H650M0 140H650" />
                  <path
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2"
                    className={previewInView ? 'motion-chart-line' : ''}
                    d="M0 120 C40 125 70 100 110 105 S180 80 220 90 S290 65 330 75 S400 80 440 60 S520 65 560 45 S610 35 650 38"
                  />
                  <path
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    d="M0 135 C50 130 120 115 180 110 S300 95 380 85 S500 70 650 55"
                  />
                  <circle cx="650" cy="38" r="4" fill="#22d3ee" />
                </svg>

                <div className="flex justify-between text-[9px] text-[#556472] mt-2 pt-2 border-t border-white/5">
                  <span>SUPPORT: {formatSamplePrice(stock.support)}</span>
                  <span className="text-[var(--cyan)]">HARGA CONTOH: {formatSamplePrice(stock.price)}</span>
                  <span>RESISTANCE: {formatSamplePrice(stock.resistance)}</span>
                </div>
              </div>

              {/* Key Technicals Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="border border-white/5 bg-[#0a0e13] p-2.5 transition-colors hover:border-[#354350]">
                  <span className="text-[9px] text-[#556472] block">TREND</span>
                  <b className="text-[var(--cyan)] font-normal text-xs">Bullish</b>
                </div>
                <div className="border border-white/5 bg-[#0a0e13] p-2.5 transition-colors hover:border-[#354350]">
                  <span className="text-[9px] text-[#556472] block">RSI 14</span>
                  <b className="text-[#e2ecf5] font-normal text-xs">{stock.rsi14} (Netral-Tinggi)</b>
                </div>
                <div className="border border-white/5 bg-[#0a0e13] p-2.5 transition-colors hover:border-[#354350]">
                  <span className="text-[9px] text-[#556472] block">EMA 20</span>
                  <b className="text-[#e2ecf5] font-normal text-xs">{formatSamplePrice(stock.ema20)}</b>
                </div>
                <div className="border border-white/5 bg-[#0a0e13] p-2.5 transition-colors hover:border-[#354350]">
                  <span className="text-[9px] text-[#556472] block">EMA 50</span>
                  <b className="text-[#e2ecf5] font-normal text-xs">{formatSamplePrice(stock.ema50)}</b>
                </div>
              </div>
            </div>

            {/* Right Col: Broker Summary & Foreign Flow (5 cols) */}
            <div className="lg:col-span-5 space-y-3">
              {/* Broker flow table preview */}
              <div className="border border-white/5 bg-[#0a0e13] p-3.5 transition-colors hover:border-[#354350]">
                <div className="flex justify-between items-center text-[10px] text-[#697987] pb-2 border-b border-white/5">
                  <span className="text-[var(--cyan)] uppercase tracking-wider font-semibold">
                    Broker Summary
                  </span>
                  <span>Top Accumulation</span>
                </div>
                <div className="space-y-1.5 mt-2.5 text-[11px]">
                  {stock.brokers.map((broker, index) => (
                    <div className="flex justify-between text-[#cad6e2]" key={broker.code}>
                      <span>{index + 1}. {broker.code} ({broker.name})</span>
                      <span className="text-emerald-400">
                        {formatSampleRupiah(broker.netValue)} @ {formatSamplePrice(broker.averagePrice)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Foreign flow card */}
              <div className="border border-white/5 bg-[#0a0e13] p-3.5 transition-colors hover:border-[#354350]">
                <div className="flex justify-between items-center text-[10px] text-[#697987] pb-1.5 border-b border-white/5">
                  <span className="uppercase tracking-wider font-semibold text-[#8fa0af]">
                    Foreign Money Flow
                  </span>
                  <span className="text-emerald-400 font-bold">NET BUY</span>
                </div>
                <div className="flex justify-between items-center pt-2 text-xs">
                  <span className="text-[#8494a2]">Akumulasi Asing:</span>
                  <span className="text-[#ffffff] font-bold">{formatSampleRupiah(stock.netForeign)}</span>
                </div>
                <p className="mt-2 mb-0 text-[9px] text-[#697987]">Aliran dana, bukan rekomendasi investasi.</p>
              </div>

              {/* Quick AI & Alert Actions Bar */}
              <div className="p-3 border border-[var(--cyan)]/20 bg-[var(--cyan)]/[0.04] text-[11px] text-[#9bb0c0] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Sparkles size={13} className="text-[var(--cyan)] shrink-0 animate-pulse" />
                  Raytech Signal AI Context Aktif
                </span>
                <Link
                  href="/analyze/BBCA"
                  className="text-[var(--cyan)] hover:underline flex items-center gap-0.5 text-[10px] group"
                >
                  <span>Buka Detail</span>
                  <ArrowRight size={10} className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
          04 RAYTECH SIGNAL AI (Scroll Reveal)
          ================================================== */}
      <section
        ref={aiRef}
        className={`ai-section shell scroll-mt-24 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          aiInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
        id="ai"
      >
        <div className="ai-copy">
          <SectionLabel>
            ANALISIS KONTEKSTUAL <span>03</span>
          </SectionLabel>

          <h2 className="text-3xl md:text-5xl font-normal text-[#eafcff] tracking-tight">
            Tanyakan kondisi pasar,
            <br />
            <em>dengan konteks datanya.</em>
          </h2>

          <p className="hero-body max-w-lg text-sm text-[#8c9ca9] mt-6 leading-relaxed">
            Raytech Signal AI menggunakan data saham yang sedang Anda analisis sebagai konteks, termasuk teknikal, broker flow, foreign flow, dan level penting.
          </p>

          <div className="flex items-center gap-2 mt-6 font-mono text-[11px]">
            <span className="px-2 py-0.5 border border-[var(--cyan)]/40 bg-[var(--cyan)]/10 text-[var(--cyan)] font-bold uppercase tracking-wider">
              GROUNDED
            </span>
            <span className="text-[#657787]">
              Grounded in Raytech market context.
            </span>
          </div>

          <div className="mt-8">
            <Link className="primary-link text-xs inline-flex group" href="/analyze/BBCA">
              <span>Coba Signal AI di BBCA</span>
              <ChevronRight size={14} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Mini Contextual Conversation Mockup */}
        <div className="border border-[var(--line)] bg-[#0c1016] p-4 sm:p-6 shadow-2xl font-mono text-xs flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--cyan)] shadow-[0_0_8px_var(--cyan)] animate-pulse" />
              <span className="text-[#f0f6fc] font-semibold text-xs">
                Raytech Signal AI
              </span>
            </div>
            <span className="text-[10px] text-[#6a7b8a]">
              Konteks: <strong className="text-[#ffffff]">BBCA</strong>
            </span>
          </div>

          {/* Conversation history items */}
          <div className="space-y-3.5">
            {/* User message 1 */}
            <div className="flex justify-end">
              <div className="max-w-[85%] border border-[var(--line)] bg-[#121820] text-[#d6e3ee] p-2.5 text-[11px] leading-relaxed">
                Broker mana yang paling banyak akumulasi?
              </div>
            </div>

            {/* Assistant response 1 */}
            <div className="flex justify-start">
              <div className="max-w-[90%] border-l-2 border-l-[var(--cyan)] border border-white/5 bg-[#0f141a] p-3 text-[11px] text-[#9fb0be] leading-relaxed space-y-1">
                <span className="text-[9px] text-[var(--cyan)] font-bold tracking-wider uppercase block">
                  ANALISIS BROKER FLOW
                </span>
                <p className="font-sans text-[#cbd8e4] m-0">
                  Pada data contoh yang ditampilkan, akumulasi net buy terbesar tercatat melalui{' '}
                  <strong className="text-[#ffffff] font-mono">{stock.topBuyer.code}</strong> sebesar{' '}
                  <strong className="text-[var(--cyan)] font-mono">{formatSampleRupiah(stock.topBuyer.netValue)}</strong> dengan harga rata-rata beli di{' '}
                  <strong className="text-[#ffffff] font-mono">Rp{formatSamplePrice(stock.topBuyer.averagePrice)}</strong>.
                </p>
              </div>
            </div>

            {/* User message 2 */}
            <div className="flex justify-end">
              <div className="max-w-[85%] border border-[var(--line)] bg-[#121820] text-[#d6e3ee] p-2.5 text-[11px] leading-relaxed">
                Apakah broker flow dan teknikal saat ini saling mendukung?
              </div>
            </div>

            {/* Assistant response 2 */}
            <div className="flex justify-start">
              <div className="max-w-[90%] border-l-2 border-l-[var(--cyan)] border border-white/5 bg-[#0f141a] p-3 text-[11px] text-[#9fb0be] leading-relaxed space-y-1">
                <span className="text-[9px] text-[var(--cyan)] font-bold tracking-wider uppercase block">
                  KONFIRMASI STRUKTUR
                </span>
                <p className="font-sans text-[#cbd8e4] m-0">
                  Pada contoh ini, harga Rp{formatSamplePrice(stock.price)} berada di atas EMA 20 (Rp{formatSamplePrice(stock.ema20)}) dan EMA 50 (Rp{formatSamplePrice(stock.ema50)}). RSI 14 berada di {stock.rsi14}, dengan resistance contoh di Rp{formatSamplePrice(stock.resistance)}.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--line)] text-[10px] text-[#556472] flex items-center justify-between">
            <span>CONTOH STATIS, BUKAN DATA WAKTU NYATA</span>
            <span>ANGKA SESUAI SNAPSHOT DI HALAMAN INI</span>
          </div>
        </div>
      </section>

      <section className="methodology shell scroll-mt-24" id="methodology">
        <div className="section-heading mb-10">
          <SectionLabel>
            SUMBER DATA &amp; METODOLOGI <span>04</span>
          </SectionLabel>
          <h2 className="text-3xl md:text-5xl font-normal text-[#eafcff] tracking-tight">
            Ketahui asal angka
            <br />
            <em className="text-[#8896a2]">sebelum membaca sinyal.</em>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[var(--line)] font-mono">
          <article className="border-r border-b border-[var(--line)] p-5 sm:p-6">
            <h3 className="m-0 text-sm font-medium text-[#f0f6fc]">Sumber data</h3>
            <p className="mt-3 mb-0 text-[11px] leading-relaxed text-[#82919e]">
              Raytech Signal API mengambil data pasar hulu dari{' '}
              <a
                href="https://stock.arjum.com/api-docs"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--cyan)] hover:underline"
              >
                IDX Edge PRO
              </a>
              . Harga terkini berasal dari agregat transaksi harian. Respons menyertakan <code>data_ts</code>, <code>served_ts</code>, dan <code>quote_age_ms</code> untuk menunjukkan waktu transaksi, waktu respons, serta umur quote.
            </p>
            <p className="mt-3 mb-0 text-[10px] leading-relaxed text-[#6f8291]">
              Data tidak memakai keterlambatan tetap. Jika suatu saham belum diperdagangkan hari itu, API dapat mengembalikan harga penutupan terakhir dengan <code>source_date</code> dan <code>data_ts</code> kosong.
            </p>
          </article>
          <article className="border-r border-b border-[var(--line)] p-5 sm:p-6">
            <h3 className="m-0 text-sm font-medium text-[#f0f6fc]">Pembaruan</h3>
            <p className="mt-3 mb-0 text-[11px] leading-relaxed text-[#82919e]">
              Frontend menyimpan respons API selama 30 detik untuk mencegah permintaan berulang. Waktu yang tampil pada halaman analisis berasal dari respons API, bukan jam perangkat pengguna.
            </p>
          </article>
          <article className="border-r border-b border-[var(--line)] p-5 sm:p-6">
            <h3 className="m-0 text-sm font-medium text-[#f0f6fc]">Indikator</h3>
            <p className="mt-3 mb-0 text-[11px] leading-relaxed text-[#82919e]">
              RSI 14, EMA 20, EMA 50, support, dan resistance bersumber dari mesin analisis teknikal IDX Edge PRO melalui endpoint analisis saham. Raytech menampilkan nilai yang diterima dari API tersebut.
            </p>
            <p className="mt-3 mb-0 text-[10px] leading-relaxed text-[#6f8291]">
              Dokumentasi publik penyedia belum memublikasikan rumus RSI 14 maupun algoritme penentuan support dan resistance. Karena itu, Raytech tidak mengklaim metode perhitungan yang belum dapat diverifikasi.
            </p>
          </article>
        </div>
      </section>

      {/* ==================================================
          05 WATCHLIST + ALERTS (Scroll Reveal + Alert Toast Entry)
          ================================================== */}
      <section
        ref={alertsRef}
        className={`why shell scroll-mt-24 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          alertsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
        id="alerts"
      >
        <div className="mb-10">
          <SectionLabel>
            WATCHLIST DAN ALERT <span>05</span>
          </SectionLabel>
          <h2 className="text-3xl md:text-5xl font-normal text-[#eafcff] tracking-tight">
            Pantau saham yang penting bagi Anda.
          </h2>
          <p className="hero-body max-w-xl text-sm text-[#8c9ca9] mt-3 leading-relaxed">
            Pantau saham pilihan Anda dan terima notifikasi otomatis saat indikator atau harga mencapai level kritis.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Sisi Kiri: Watchlist */}
          <div className="border border-[var(--line)] bg-[#0a0e13] p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] text-[#647482] pb-3 border-b border-[var(--line)]">
                <span className="text-[var(--cyan)] font-semibold tracking-wider uppercase">
                  WATCHLIST
                </span>
                <span>AKSES CEPAT</span>
              </div>
              <h3 className="text-lg font-normal text-[#f0f6fc] mt-4 mb-2 font-mono">
                Pantau Saham Favorit
              </h3>
              <p className="text-xs text-[#8494a2] leading-relaxed mb-5">
                Simpan saham yang Anda pantau dan akses analisisnya lebih cepat. Fitur ini memerlukan akun Google.
              </p>

              {/* Watchlist items table mock */}
              <div className="space-y-2 font-mono text-xs">
                {LANDING_SAMPLE.tickers
                  .filter((ticker) => watchlistNames[ticker.symbol])
                  .map((ticker) => ({
                    sym: ticker.symbol,
                    name: watchlistNames[ticker.symbol],
                    price: formatSamplePrice(ticker.price),
                    chg: formatSamplePercent(ticker.changePercent),
                    pos: ticker.changePercent >= 0,
                  }))
                  .map((s) => (
                  <div
                    key={s.sym}
                    className="flex items-center justify-between p-2.5 border border-white/5 bg-[#0e1319] hover:border-[#354350] transition-colors"
                  >
                    <div>
                      <span className="font-bold text-[#f0f6fc] mr-2">{s.sym}</span>
                      <span className="text-[10px] text-[#697987] hidden sm:inline">
                        {s.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[#e2ecf5]">{s.price}</span>
                      <span className={`text-[11px] ${s.pos ? 'text-[var(--cyan)]' : 'text-[#ef7979]'}`}>
                        {s.chg}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-5 mt-4 border-t border-[var(--line)] flex justify-end">
              <Link
                href="/watchlist"
                className="text-xs text-[var(--cyan)] font-mono hover:underline flex items-center gap-1 group"
              >
                <span>Buka Watchlist</span>
                <ArrowRight size={12} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* Sisi Kanan: Smart Alerts */}
          <div className="border border-[var(--line)] bg-[#0a0e13] p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] text-[#647482] pb-3 border-b border-[var(--line)]">
                <span className="text-[var(--cyan)] font-semibold tracking-wider uppercase">
                  SMART ALERTS
                </span>
                <span>NOTIFIKASI DALAM APLIKASI</span>
              </div>
              <h3 className="text-lg font-normal text-[#f0f6fc] mt-4 mb-2 font-mono">
                Notifikasi Kondisi Terpenuhi
              </h3>
              <p className="text-xs text-[#8494a2] leading-relaxed mb-5">
                Dapatkan notifikasi dalam aplikasi ketika harga, RSI, support, atau resistance memenuhi kondisi yang Anda tentukan. Pembuatan alert memerlukan akun Google.
              </p>

              {/* Toast style alert visual with reveal transition */}
              <div
                className={`border border-[#222e3b] bg-[#0c1016] p-4 font-mono border-l-2 border-l-[var(--cyan)] shadow-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  alertsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                }`}
              >
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] shadow-[0_0_6px_var(--cyan)] animate-pulse" />
                    <span className="text-[10px] tracking-wider text-[#8fa0af] font-semibold uppercase">
                      ALERT TRIGGERED
                    </span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-xs bg-[var(--cyan)]/20 text-[var(--cyan)] font-bold tracking-wider uppercase">
                    BARU
                  </span>
                </div>

                <div className="pt-3 pb-1">
                  <div className="font-bold text-sm text-[#f0f6fc] tracking-wider">
                    BBCA
                  </div>
                  <div className="text-xs text-[#cad5df] font-medium mt-0.5">
                    Harga menembus target
                  </div>
                  <div className="font-mono text-xs text-[var(--cyan)] font-semibold mt-2">
                    Rp{formatSamplePrice(stock.price)} &gt; Rp5.000
                  </div>
                </div>

                <div className="pt-3 mt-1 flex justify-end">
                  <span className="text-[11px] text-[var(--cyan)] font-mono font-medium flex items-center gap-1 group cursor-pointer">
                    <span>Lihat Analisis</span>
                    <ArrowRight size={12} className="transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>

              {/* Supported alert conditions */}
              <div className="flex flex-wrap gap-1.5 mt-4 font-mono text-[9px] text-[#697987]">
                <span className="border border-white/5 bg-white/5 px-2 py-0.5">
                  Harga &gt; Target
                </span>
                <span className="border border-white/5 bg-white/5 px-2 py-0.5">
                  Harga &lt; Target
                </span>
                <span className="border border-white/5 bg-white/5 px-2 py-0.5">
                  Break Resistance
                </span>
                <span className="border border-white/5 bg-white/5 px-2 py-0.5">
                  Break Support
                </span>
                <span className="border border-white/5 bg-white/5 px-2 py-0.5">
                  RSI &gt; 70
                </span>
                <span className="border border-white/5 bg-white/5 px-2 py-0.5">
                  RSI &lt; 30
                </span>
              </div>
            </div>

            <div className="pt-5 mt-4 border-t border-[var(--line)] flex justify-end">
              <Link
                href="/app"
                className="text-xs text-[var(--cyan)] font-mono hover:underline flex items-center gap-1 group"
              >
                <span>Atur Alert Anda</span>
                <ArrowRight size={12} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
          06 FINAL CTA & FOOTER (Scroll Reveal)
          ================================================== */}
      <section
        ref={ctaRef}
        className={`final-cta shell scroll-mt-24 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          ctaInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
        id="launch"
      >
        <SectionLabel>RAYTECH / SIGNAL</SectionLabel>
        <h2 className="text-3xl md:text-5xl font-normal text-[#eafcff] tracking-tight">
          Baca kondisi pasar
          <br />
          <em>dengan konteks yang lebih lengkap.</em>
        </h2>
        <p className="hero-body max-w-xl mx-auto text-sm text-[#8c9ca9] mt-5 mb-8 leading-relaxed">
          Data pasar terstruktur, analisis teknikal, aktivitas broker, alert, dan AI kontekstual dalam satu ruang kerja. Gratis selama beta.
        </p>

        <div className="flex justify-center items-center gap-5">
          <Link className="primary-link text-xs inline-flex px-6 py-3 font-mono group" href="/app">
            <span>Buka Raytech Signal</span>
            <ChevronRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <a
            className="secondary-link text-xs font-mono group"
            href="https://raytech.cloud"
            target="_blank"
            rel="noreferrer"
          >
            <span>Kembali ke Raytech</span>
            <ArrowUpRight size={13} className="inline ml-1 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>

        <p className="font-mono text-[11px] text-[#55636f] mt-6">
          Analisis berbasis data pasar. Bukan rekomendasi investasi.
        </p>
      </section>

      {/* Footer */}
      <footer className="footer shell">
        <div>
          <Link className="brand" href="#top">
            <span>RAYTECH</span>
            <b>/</b>
            <strong>SIGNAL</strong>
          </Link>
          <p className="text-xs text-[#6e7d8c] mt-2">
            Market intelligence workspace untuk saham Indonesia.
          </p>
        </div>

        <div className="footer-links font-mono text-xs">
          <a href="#features">Fitur</a>
          <a href="#preview">Contoh tampilan</a>
          <a href="#methodology">Sumber data &amp; metodologi</a>
          <a href="#ai">Signal AI</a>
          <a href="#alerts">Watchlist &amp; Alerts</a>
          <a href="https://raytech.cloud/terms" target="_blank" rel="noreferrer">
            Syarat &amp; Ketentuan Layanan
          </a>
          <a href="https://raytech.cloud/privacy" target="_blank" rel="noreferrer">
            Kebijakan Privasi Data
          </a>
          <a href="https://raytech.cloud" target="_blank" rel="noreferrer">
            Raytech Cloud
          </a>
        </div>

        <span className="footer-beta font-mono text-xs">BETA</span>

        <div className="footer-bottom font-mono text-[10px] text-[#52606c] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-white/80 font-medium">Raytech Signal</span>
            <span className="text-white/30">&bull;</span>
            <a
              href="https://raytech.cloud/terms"
              target="_blank"
              rel="noreferrer"
              className="text-[#8795a1] hover:text-[var(--cyan)] transition-colors no-underline"
            >
              Syarat &amp; Ketentuan Layanan
            </a>
            <span className="text-white/30">&bull;</span>
            <a
              href="https://raytech.cloud/privacy"
              target="_blank"
              rel="noreferrer"
              className="text-[#8795a1] hover:text-[var(--cyan)] transition-colors no-underline"
            >
              Kebijakan Privasi Data
            </a>
            <span className="text-white/30">&bull;</span>
            <a
              href="https://raytech.cloud/#contact"
              target="_blank"
              rel="noreferrer"
              className="text-[#8795a1] hover:text-[var(--cyan)] transition-colors no-underline"
            >
              Contact / Support
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span>&copy; 2026 Raytech.</span>
            <span>&bull;</span>
            <span>Untuk informasi. Bukan rekomendasi investasi.</span>
          </div>
        </div>
      </footer>
    </main>
  )
}

export default SignalLanding
