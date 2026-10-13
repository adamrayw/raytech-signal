'use client'

import { ArrowUpRight, ChevronRight, Menu, Radio, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getStockDetailApi, formatStockPrice } from '@/lib/signal-api'

const features = [
  { title: 'Stock Analysis', text: 'Analyze a selected stock using structured market information and technical indicators.', body: 'BBCA\nTrend: Bullish\nRSI: 61.5' },
  { title: 'Technical Indicators', text: 'Display the metrics that explain market context without overwhelming the view.', body: 'RSI · EMA · VOLUME\nSUPPORT · RESISTANCE · TREND' },
  { title: 'AI Insight', text: 'Convert structured market information into concise, understandable analysis.', body: '“Momentum remains constructive while price approaches resistance.”' },
  { title: 'Scenario Analysis', text: 'Present possible scenarios instead of deterministic predictions.', body: 'BULLISH  Break above 9,650\nNEUTRAL  Consolidation\nBEARISH  Break below 9,250' },
  { title: 'Watchlist', text: 'Save selected stocks for easier monitoring.', body: 'COMING SOON' },
  { title: 'Price Alerts', text: 'Track selected price or market conditions when they matter.', body: 'COMING SOON' },
]

function SignalNavbar() {
  const [open, setOpen] = useState(false)
  return <header className="site-header"><a className="brand" href="#top"><span>RAYTECH</span><b>/</b><strong>SIGNAL</strong></a><nav className={open ? 'nav-links is-open' : 'nav-links'}><a href="#product" onClick={() => setOpen(false)}>Product</a><a href="#methodology" onClick={() => setOpen(false)}>Methodology</a><a href="#features" onClick={() => setOpen(false)}>Features</a><a href="#about" onClick={() => setOpen(false)}>About</a></nav><div className="nav-actions"><span className="beta-dot"><i /> BETA</span><a className="raytech-link" href="https://raytech.cloud">Kembali ke Raytech <ArrowUpRight size={13} /></a><a className="nav-cta" href="/app">Buka Signal <ChevronRight size={14} /></a></div><button className="menu-button" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></header>
}

type TickerItem = { symbol: string; price: string; change: string; positive: boolean }

const trackedSymbols = ['BBCA', 'BBRI', 'BMRI', 'TLKM', 'ASII', 'BBNI', 'GOTO', 'UNVR']
const initialIdxPrices: TickerItem[] = [
  { symbol: 'BBCA', price: '5.950', change: '0,00%', positive: true },
  { symbol: 'BBRI', price: '3.080', change: '-0,96%', positive: false },
  { symbol: 'BMRI', price: '5.150', change: '+0,49%', positive: true },
  { symbol: 'TLKM', price: '2.840', change: '-0,70%', positive: false },
  { symbol: 'ASII', price: '4.980', change: '+1,22%', positive: true },
  { symbol: 'BBNI', price: '4.320', change: '+0,23%', positive: true },
  { symbol: 'GOTO', price: '68', change: '+1,49%', positive: true },
  { symbol: 'UNVR', price: '1.595', change: '+0,63%', positive: true },
]

function LivePriceMarquee() {
  const [items, setItems] = useState<TickerItem[]>(initialIdxPrices)

  useEffect(() => {
    let isMounted = true

    async function loadIdxPrices() {
      try {
        const results = await Promise.allSettled(
          trackedSymbols.map((sym) => getStockDetailApi(sym))
        )
        if (!isMounted) return

        setItems((current) =>
          current.map((item) => {
            const match = results.find(
              (r) => r.status === 'fulfilled' && r.value.symbol === item.symbol
            )
            if (!match || match.status !== 'fulfilled') return item
            const d = match.value
            const changePercent = d.change_percent ?? 0
            const sign = changePercent > 0 ? '+' : ''
            const changeFormatted = `${sign}${changePercent.toFixed(2).replace('.', ',')}%`
            return {
              symbol: d.symbol,
              price: formatStockPrice(d.price),
              change: changeFormatted,
              positive: changePercent >= 0,
            }
          })
        )
      } catch (err) {
        console.warn('Gagal memuat harga ticker IDX:', err)
      }
    }

    loadIdxPrices()
    return () => {
      isMounted = false
    }
  }, [])

  const repeated = [...items, ...items]
  return (
    <section className="live-marquee" aria-label="Live IDX stock prices">
      <div className="live-label">
        <i /> LIVE / IDX
      </div>
      <div className="marquee-viewport">
        <div className="marquee-track">
          {repeated.map((item, index) => (
            <Link
              href={`/analyze/${item.symbol}`}
              className="ticker-item hover:opacity-80 transition-opacity"
              key={`${item.symbol}-${index}`}
            >
              <b>{item.symbol}</b>
              <span>{item.price}</span>
              <em className={item.positive ? 'up' : 'down'}>{item.change}</em>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function MarketPreview() {
  return <div className="market-preview panel-grid"><div className="preview-topline"><span>MARKET INTELLIGENCE / PREVIEW</span><span>NOT REAL-TIME DATA</span></div><div className="quote-head"><div><span className="symbol">BBCA</span><span className="company">Bank Central Asia</span></div><div className="price"><strong>9,450</strong><span>+1.07%</span></div></div><div className="chart-wrap"><svg viewBox="0 0 600 190" role="img" aria-label="Illustrative BBCA price chart"><path className="chart-grid" d="M0 30H600M0 80H600M0 130H600M0 180H600" /><path className="chart-line" d="M0 145 C24 148 30 130 55 138 S91 110 112 120 S145 90 170 110 S203 82 222 96 S255 112 274 90 S305 100 327 68 S360 80 378 60 S412 80 435 62 S465 44 482 63 S514 35 534 48 S566 28 600 38" /><circle className="chart-dot" cx="600" cy="38" r="4" /></svg><div className="chart-axis"><span>09:00</span><span>11:00</span><span>13:00</span><span>15:00</span></div></div><div className="quote-stats"><span><b>MARKET</b>IDX</span><span><b>STATUS</b><em>OPEN</em></span><span><b>TIMEFRAME</b>1D</span><span><b>TREND</b><em>BULLISH</em></span><span><b>RSI</b>61.5</span><span><b>VOLUME</b>1.23x Avg</span></div><div className="insight"><span className="section-kicker"><Radio size={12} /> AI INSIGHT</span><p>Momentum remains constructive while price approaches the current resistance area. A confirmed break above resistance may indicate continuation, while rejection could increase short-term consolidation risk.</p><small>Last updated · 14:32 WIB</small></div></div>
}

function SectionLabel({ children }: { children: React.ReactNode }) { return <p className="section-label">{children}</p> }
function ArrowLink({ children }: { children: React.ReactNode }) { return <a className="arrow-link" href="#launch">{children} <ChevronRight size={15} /></a> }

export function SignalLanding() {
  return <main id="top"><SignalNavbar /><LivePriceMarquee /><section className="hero shell" id="product"><div className="hero-copy"><SectionLabel>RAYTECH / SIGNAL <span>BETA</span></SectionLabel><h1>Market intelligence,<br /><em>without the noise.</em></h1><p className="hero-sub">Structured data.<br /><strong>AI-assisted interpretation.</strong></p><p className="hero-body">Raytech Signal combines structured market data, technical indicators, and AI-assisted analysis to help you understand market conditions with more clarity.</p><div className="hero-actions"><a className="primary-link" href="/app">Buka Signal <ChevronRight size={16} /></a><a className="secondary-link" href="#methodology">How it works</a></div><small className="hero-note">Currently focused on Indonesian equities.</small></div><MarketPreview /></section><section className="principles shell" id="about"><div className="principles-intro"><SectionLabel>THE SIGNAL APPROACH</SectionLabel><h2>Clarity is<br />a feature.</h2></div><div className="principle-grid">{[['01','Data First','AI does not invent market data. Analysis begins with structured financial information.'],['02','Structured Analysis','Technical indicators and market context are processed before AI interpretation.'],['03','AI Assisted','AI explains structured information in a more understandable and practical format.']].map(([n,t,d]) => <article key={n}><span className="index">{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></section><section className="methodology shell" id="methodology"><div className="section-heading"><SectionLabel>METHODOLOGY</SectionLabel><h2>From market data<br /><em>to understandable insight.</em></h2></div><div className="flow">{[['01','MARKET DATA','Prices, volume, and relevant market information.'],['02','INDICATOR ENGINE','Technical metrics calculated from structured data.'],['03','STRUCTURED ANALYSIS','Trend, momentum, support, resistance, and context.'],['04','AI INTERPRETATION','AI explains processed data without changing values.'],['05','SIGNAL OUTPUT','Structured market insight and scenario analysis.']].map(([n,t,d], i) => <div className="flow-step" key={n}><span>{n}</span><div><b>{t}</b><p>{d}</p></div>{i < 4 && <ChevronRight className="flow-arrow" size={18} />}</div>)}</div></section><section className="features shell" id="features"><div className="section-heading row-heading"><div><SectionLabel>PRODUCT CAPABILITIES</SectionLabel><h2>Built for focused analysis.</h2></div><p>Everything you need to understand the market context. Nothing that gets in the way.</p></div><div className="feature-grid">{features.map((f, i) => <article className="feature" key={f.title}><span className="feature-number">0{i + 1}</span><h3>{f.title}</h3><p>{f.text}</p><pre>{f.body}</pre>{i > 3 && <span className="coming">COMING SOON</span>}</article>)}</div></section><section className="dashboard-section shell"><div className="section-heading"><SectionLabel>ANALYSIS PREVIEW</SectionLabel><h2>One view.<br /><em>The context that matters.</em></h2></div><Dashboard /></section><section className="ai-section shell"><div className="ai-copy"><SectionLabel>SIGNAL AI</SectionLabel><h2>AI interprets.<br /><em>Data stays factual.</em></h2><p>Signal uses AI as an interpretation layer, not as the source of financial data.</p><p className="technical-note">AI output is constrained to the structured data provided by Signal.</p></div><div className="ai-architecture"><div className="architecture-flow">{['STRUCTURED MARKET DATA','SIGNAL ANALYSIS ENGINE','VALIDATED CONTEXT','AI INTERPRETATION','READABLE INSIGHT'].map((x, i) => <div key={x}><span>{x}</span>{i < 4 && <b>↓</b>}</div>)}</div><pre><span>{'{'}</span>{'\n  "symbol": "BBCA",\n  "price": 9450,\n  "rsi_14": 61.5,\n  "support": 9250,\n  "resistance": 9650,\n  "trend": "bullish"\n'}<span>{'}'}</span><br /><br /><i>“Momentum remains constructive while price approaches resistance.”</i></pre></div></section><section className="roadmap shell"><div className="section-heading"><SectionLabel>PRODUCT STATUS</SectionLabel><h2>Built in public.<br /><em>Improved continuously.</em></h2></div><div className="roadmap-list">{[['BETA','Stock Analysis'],['BETA','Technical Indicators'],['BETA','AI Interpretation'],['BUILDING','Watchlist'],['BUILDING','Price Alerts'],['PLANNED','Telegram Integration'],['EXPLORING','Portfolio Intelligence']].map(([s,n]) => <div key={n}><span className={'status '+s.toLowerCase()}>{s}</span><b>{n}</b><ChevronRight size={15} /></div>)}</div></section><section className="why shell"><div><SectionLabel>WHY SIGNAL</SectionLabel><h2>Less noise.<br /><em>More context.</em></h2></div><div className="why-grid">{[['01','Focused','Only show information that helps explain current market conditions.'],['02','Transparent','Separate factual market data from AI-generated interpretation.'],['03','Practical','Present scenarios and risk context instead of deterministic predictions.']].map(([n,t,d]) => <article key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></section><section className="disclaimer shell"><div><SectionLabel>IMPORTANT INFORMATION</SectionLabel><h2>Analysis, not advice.</h2></div><div className="disclaimer-content"><p>Raytech Signal provides market analysis and informational content only. It does not provide financial advice, investment recommendations, or guarantees of future performance.</p><div className="disclaimer-notes"><p>Market data may be delayed depending on the underlying data provider.</p><p>Always perform your own research before making investment decisions.</p></div></div></section><section className="final-cta shell" id="launch"><SectionLabel>RAYTECH / SIGNAL</SectionLabel><h2>See the market<br /><em>with more context.</em></h2><p>Structured analysis and AI-assisted interpretation in one focused workspace.</p><div><a className="primary-link" href="/app">Buka Signal <ChevronRight size={16} /></a><a className="secondary-link" href="https://raytech.cloud">Kembali ke Raytech <ArrowUpRight size={14} /></a></div></section><footer className="footer shell"><div><a className="brand" href="#top"><span>RAYTECH</span><b>/</b><strong>SIGNAL</strong></a><p>AI Stock &amp; Market Intelligence</p></div><div className="footer-links"><a href="#product">Product</a><a href="#methodology">Methodology</a><a href="#features">Status</a><a href="https://raytech.cloud">Raytech</a></div><span className="footer-beta">BETA</span><div className="footer-bottom"><span>© 2026 Raytech</span><span>Built by Adam.</span><span>Informational use only. Not financial advice.</span></div></footer></main>
}

function Dashboard() { return <div className="dashboard"><aside><div className="dash-brand">R / SIGNAL</div><div className="dash-search"><Search size={13} /> Search</div><small>WATCHLIST</small>{['BBCA','BBRI','BMRI','TLKM'].map((x, i) => <div className={i === 0 ? 'watch active' : 'watch'} key={x}><b>{x}</b><span>{['9,450','4,180','6,225','2,860'][i]}</span></div>)}</aside><div className="dash-main"><div className="dash-title"><div><span>INDONESIA / IDX</span><h3>BBCA <small>Bank Central Asia</small></h3></div><div className="dash-price"><b>9,450</b><em>+1.07%</em></div></div><div className="dash-chart"><svg viewBox="0 0 700 190"><path className="chart-grid" d="M0 30H700M0 80H700M0 130H700M0 180H700" /><path className="chart-line" d="M0 150 C40 155 48 120 75 135 S120 110 150 125 S190 70 225 105 S270 120 300 80 S340 97 370 66 S420 75 450 55 S490 90 520 62 S560 40 585 60 S630 28 700 42" /></svg><div className="range-tabs"><span>1D</span><span>1W</span><span>1M</span><span>3M</span><span>1Y</span></div></div><div className="key-metrics"><small>KEY METRICS</small>{[['TREND','Bullish'],['RSI','61.5'],['EMA20','9,315'],['EMA50','9,100'],['SUPPORT','9,250'],['RESISTANCE','9,650']].map(([a,b]) => <div key={a}><span>{a}</span><b className={a === 'TREND' ? 'cyan' : ''}>{b}</b></div>)}</div><div className="analysis"><div><small>AI ANALYSIS</small><h4>Market Context</h4><p>Momentum remains constructive with price trading above key moving averages.</p></div><div><small>POTENTIAL SCENARIOS</small><p><b className="cyan">Bullish</b> Break above 9,650</p><p><b>Neutral</b> Consolidation</p><p><b className="red">Bearish</b> Break below 9,250</p></div><div><small>RISK</small><p>Price is approaching resistance and short-term momentum may weaken if buying volume declines.</p></div></div></div></div> }

export default SignalLanding
