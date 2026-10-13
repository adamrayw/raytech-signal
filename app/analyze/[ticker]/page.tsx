import type { Metadata } from 'next'
import { getStockDetailApi, formatStockPrice } from '@/lib/signal-api'
import { StockDetailView } from '@/components/app/stock-detail-view'

interface PageProps {
  params: Promise<{ ticker: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { ticker } = await params
  const normalized = ticker.toUpperCase()

  try {
    const detail = await getStockDetailApi(normalized)
    const sign = detail.change_percent >= 0 ? '+' : ''
    const changeFormatted = `${sign}${detail.change_percent.toFixed(2).replace('.', ',')}%`

    return {
      title: `${detail.symbol} Rp${formatStockPrice(detail.price)} (${changeFormatted}) — Raytech Signal`,
      description: `Analisis intelijen saham ${detail.symbol} (${detail.name}) di Bursa Efek Indonesia (IDX). Status: ${detail.market_label}. Volume: ${detail.volume.toLocaleString('id-ID')}.`,
    }
  } catch {
    return {
      title: `${normalized} — Raytech Signal`,
      description: `Analisis teknikal saham ${normalized} di Bursa Efek Indonesia (IDX).`,
    }
  }
}

export default async function AnalyzePage({ params }: PageProps) {
  const { ticker } = await params
  const normalized = ticker.toUpperCase()

  return <StockDetailView ticker={normalized} />
}

