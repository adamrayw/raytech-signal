'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getStockDetailApi, formatStockPrice } from '@/lib/signal-api'

export type TickerItem = {
  symbol: string
  price: string
  change: string
  positive: boolean
}

export const trackedSymbols = ['BBCA', 'BBRI', 'BMRI', 'TLKM', 'ASII', 'BBNI', 'GOTO', 'UNVR']

export const initialIdxPrices: TickerItem[] = [
  { symbol: 'BBCA', price: '5.950', change: '0,00%', positive: true },
  { symbol: 'BBRI', price: '3.080', change: '-0,96%', positive: false },
  { symbol: 'BMRI', price: '5.150', change: '+0,49%', positive: true },
  { symbol: 'TLKM', price: '2.840', change: '-0,70%', positive: false },
  { symbol: 'ASII', price: '4.980', change: '+1,22%', positive: true },
  { symbol: 'BBNI', price: '4.320', change: '+0,23%', positive: true },
  { symbol: 'GOTO', price: '68', change: '+1,49%', positive: true },
  { symbol: 'UNVR', price: '1.595', change: '+0,63%', positive: true },
]

interface LivePriceMarqueeProps {
  className?: string
}

export function LivePriceMarquee({ className = '' }: LivePriceMarqueeProps) {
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
    <section className={`live-marquee ${className}`} aria-label="Live IDX stock prices">
      <div className="live-label shrink-0">
        <i /> LIVE / IDX
      </div>
      <div className="marquee-viewport group">
        <div className="marquee-track group-hover:[animation-play-state:paused]">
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

export default LivePriceMarquee
