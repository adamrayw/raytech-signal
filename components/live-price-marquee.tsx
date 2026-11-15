'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  getMarketQuotesApi,
  type MarketQuoteItem,
  type MarketQuotesResponse,
} from '@/lib/signal-api'
import { formatSamplePercent, formatSamplePrice } from '@/lib/landing-sample-data'

const TICKER_SYMBOLS = ['BBCA', 'BBRI', 'BMRI', 'TLKM', 'ASII', 'BBNI', 'ICBP', 'UNVR']
const REFRESH_INTERVAL_MS = 30_000

function formatUpdatedAt(data: MarketQuotesResponse): string {
  const timestamps = Object.values(data.stocks)
    .map((quote) => Date.parse(quote.data_ts))
    .filter(Number.isFinite)

  if (timestamps.length === 0) return data.market.label

  return `Diperbarui ${new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(Math.max(...timestamps)))} WIB`
}

interface LivePriceMarqueeProps {
  className?: string
}

export function LivePriceMarquee({ className = '' }: LivePriceMarqueeProps) {
  const [quotes, setQuotes] = useState<MarketQuoteItem[]>([])
  const [freshness, setFreshness] = useState('Memuat harga pasar')
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true

    const loadQuotes = async () => {
      try {
        const data = await getMarketQuotesApi(TICKER_SYMBOLS)
        if (!active) return

        const nextQuotes = TICKER_SYMBOLS
          .map((symbol) => data.stocks[symbol])
          .filter((quote): quote is MarketQuoteItem => Boolean(quote))

        setQuotes(nextQuotes)
        setFreshness(formatUpdatedAt(data))
        setError(nextQuotes.length === 0)
      } catch {
        if (!active) return
        setError(true)
        setFreshness('Harga pasar tidak tersedia')
      }
    }

    void loadQuotes()
    const interval = window.setInterval(loadQuotes, REFRESH_INTERVAL_MS)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [])

  const repeated = [...quotes, ...quotes]

  return (
    <section className={`live-marquee ${className}`} aria-label="Harga saham IDX terkini">
      <div className="live-label shrink-0" title={freshness}>
        {error ? 'DATA / IDX' : 'LIVE / IDX'}
        <span className="ml-1 hidden text-[9px] opacity-70 sm:inline">· {freshness}</span>
      </div>
      <div className="marquee-viewport group" aria-live="polite">
        {quotes.length === 0 ? (
          <div className="ticker-item text-[#7f8f9e]">
            {error ? 'Harga pasar sedang tidak tersedia' : 'Memuat harga pasar...'}
          </div>
        ) : (
          <div className="marquee-track group-hover:[animation-play-state:paused]">
            {repeated.map((item, index) => (
              <Link
                href={`/analyze/${item.code}`}
                className="ticker-item hover:opacity-80 transition-opacity"
                key={`${item.code}-${index}`}
              >
                <b>{item.code}</b>
                <span>{formatSamplePrice(item.last_price)}</span>
                <em className={item.change_pct >= 0 ? 'up' : 'down'}>
                  {formatSamplePercent(item.change_pct)}
                </em>
              </Link>
            ))}
          </div>
        )}
      </div>
      <span className="sr-only">{freshness}</span>
    </section>
  )
}

export default LivePriceMarquee
