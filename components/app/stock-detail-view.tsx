'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  getStockDetailApi,
  getStockHistoryApi,
  getStockAnalysisApi,
  getStockAI,
  type StockDetail,
  type StockHistoryPoint,
  type StockAnalysis,
  type SignalAIResponse,
  type HistoryPeriod,
  ApiError,
} from '@/lib/signal-api'
import { saveRecentlyViewedStock } from '@/lib/recent-stocks'
import { AppShell } from './app-shell'
import { StockHeader } from './stock-header'
import { PriceChart } from './price-chart'
import { ForeignFlow } from './foreign-flow'
import { KeyMetrics } from './key-metrics'
import { TechnicalStructure } from './technical-structure'
import { AIAnalysis } from './ai-analysis'
import { ScenarioAnalysis } from './scenario-analysis'
import { RiskPanel } from './risk-panel'
import { ConfidenceMatrix } from './confidence-matrix'
import { StructuredData } from './structured-data'
import { SignalDisclaimer } from './signal-disclaimer'
import { StockNotFound, StockErrorState } from './empty-states'
import { StockDetailSkeleton } from './loading-skeleton'

interface StockDetailViewProps {
  ticker: string
  initialDetail?: StockDetail | null
  initialAnalysis?: StockAnalysis | null
  initialHistory?: StockHistoryPoint[] | null
}

export function StockDetailView({
  ticker,
  initialDetail = null,
  initialAnalysis = null,
  initialHistory = null,
}: StockDetailViewProps) {
  const normalizedTicker = ticker.toUpperCase()

  const [detail, setDetail] = useState<StockDetail | null>(initialDetail)
  const [analysis, setAnalysis] = useState<StockAnalysis | null>(initialAnalysis)
  const [history, setHistory] = useState<StockHistoryPoint[]>(initialHistory || [])
  const [period, setPeriod] = useState<HistoryPeriod>('1mo')

  // Independent Signal AI state
  const [aiData, setAiData] = useState<SignalAIResponse | null>(null)
  const [isAiLoading, setIsAiLoading] = useState<boolean>(true)
  const [aiError, setAiError] = useState<boolean>(false)

  const [isLoading, setIsLoading] = useState<boolean>(!initialDetail)
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false)
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false)
  const [error, setError] = useState<{ status?: number; message?: string } | null>(null)

  // Primary loader for required stock data
  const loadStockData = useCallback(
    async (showLoadingState = true) => {
      if (showLoadingState) {
        setIsLoading(true)
      }
      setError(null)

      try {
        const [detailData, analysisData, historyData] = await Promise.all([
          getStockDetailApi(normalizedTicker),
          getStockAnalysisApi(normalizedTicker).catch((err) => {
            console.warn('Gagal memuat technical analysis:', err)
            return null
          }),
          getStockHistoryApi(normalizedTicker, period).catch((err) => {
            console.warn('Gagal memuat history:', err)
            return []
          }),
        ])

        setDetail(detailData)
        if (analysisData) setAnalysis(analysisData)
        if (historyData) setHistory(historyData)

        // Save into recently viewed
        if (detailData) {
          saveRecentlyViewedStock({
            symbol: detailData.symbol,
            name: detailData.name,
            price: detailData.price,
            changePercent: detailData.change_percent,
          })
        }
      } catch (err: unknown) {
        console.error('Error fetching stock:', err)
        if (err instanceof ApiError) {
          setError({ status: err.status, message: err.message })
        } else if (err instanceof Error) {
          setError({ message: err.message })
        } else {
          setError({ message: 'Gagal terhubung ke Raytech Signal API.' })
        }
      } finally {
        setIsLoading(false)
        setIsRefreshing(false)
      }
    },
    [normalizedTicker, period]
  )

  // Independent Signal AI loader
  const loadAiData = useCallback(async () => {
    setIsAiLoading(true)
    setAiError(false)
    try {
      const res = await getStockAI(normalizedTicker)
      setAiData(res)
    } catch (err) {
      console.warn('Gagal memuat Signal AI:', err)
      setAiError(true)
    } finally {
      setIsAiLoading(false)
    }
  }, [normalizedTicker])

  // Initial load when ticker changes
  useEffect(() => {
    loadStockData(true)
    loadAiData()
  }, [loadStockData, loadAiData])

  // Handle period change: only fetch history without re-fetching detail, analysis, or AI
  const handlePeriodChange = async (newPeriod: HistoryPeriod) => {
    if (newPeriod === period) return
    setPeriod(newPeriod)
    setIsLoadingHistory(true)
    try {
      const historyData = await getStockHistoryApi(normalizedTicker, newPeriod)
      setHistory(historyData)
    } catch (err: unknown) {
      console.warn(`Gagal memuat history periode ${newPeriod}:`, err)
    } finally {
      setIsLoadingHistory(false)
    }
  }

  const handleRefresh = () => {
    setIsRefreshing(true)
    loadStockData(false)
    loadAiData()
  }

  // Error / Not found states for required stock data
  if (error) {
    if (error.status === 404) {
      return (
        <AppShell breadcrumb={['Signal', 'Pasar', normalizedTicker]}>
          <StockNotFound symbol={normalizedTicker} />
        </AppShell>
      )
    }
    return (
      <AppShell breadcrumb={['Signal', 'Pasar', normalizedTicker]}>
        <StockErrorState
          symbol={normalizedTicker}
          status={error.status}
          message={error.message}
          onRetry={() => {
            loadStockData(true)
            loadAiData()
          }}
        />
      </AppShell>
    )
  }

  return (
    <AppShell
      breadcrumb={['Signal', 'Pasar', normalizedTicker]}
      marketStatus={
        detail
          ? {
              isOpen: detail.market_state?.toLowerCase() === 'open',
              label:
                detail.market_label ||
                (detail.market_state?.toLowerCase() === 'open'
                  ? 'Pasar buka'
                  : 'Market tutup'),
            }
          : undefined
      }
    >
      {isLoading && !detail ? (
        <StockDetailSkeleton />
      ) : detail ? (
        <div className="space-y-6">
          {/* 1. Header with Actions & OHLCV Strip */}
          <section aria-label="Informasi saham">
            <StockHeader
              detail={detail}
              onRefresh={handleRefresh}
              isRefreshing={isRefreshing}
            />
          </section>

          {/* 2. Price Chart with client-calculated EMA20 & EMA50 */}
          <section aria-label="Grafik harga">
            <PriceChart
              points={history}
              symbol={detail.symbol}
              activePeriod={period}
              onPeriodChange={handlePeriodChange}
              isLoading={isLoadingHistory}
            />
          </section>

          {/* 3. Foreign Flow Activity */}
          <section aria-label="Aktivitas transaksi">
            <ForeignFlow detail={detail} />
          </section>

          {/* 4. Market Structure & Technical Indicators */}
          {analysis && (
            <section
              aria-label="Struktur pasar dan indikator"
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <KeyMetrics analysis={analysis} detail={detail} />
              <TechnicalStructure analysis={analysis} detail={detail} />
            </section>
          )}

          {/* 5. Signal AI Section (Fetches independently) */}
          <section aria-label="Signal AI">
            <AIAnalysis
              data={aiData}
              isLoading={isAiLoading}
              error={aiError}
              onRetry={loadAiData}
              symbol={detail.symbol}
            />
          </section>

          {/* 6. Scenario Analysis based on Support & Resistance */}
          <section aria-label="Analisis skenario">
            <ScenarioAnalysis aiData={aiData} analysis={analysis} />
          </section>

          {/* 7. Key Risks & System Confidence */}
          <section
            aria-label="Risiko dan konteks analisis"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <RiskPanel
              aiData={aiData}
              analysis={analysis || undefined}
              detail={detail}
            />
            <ConfidenceMatrix />
          </section>

          {/* 8. Raw Structured Data (JSON Payload) */}
          <section aria-label="Data terstruktur">
            <StructuredData
              payload={{
                symbol: detail.symbol,
                name: detail.name,
                market: detail.market,
                currency: detail.currency,
                price: detail.price,
                change: detail.change,
                change_percent: detail.change_percent,
                open: detail.open,
                high: detail.high,
                low: detail.low,
                previous_close: detail.previous_close,
                volume: detail.volume,
                frequency: detail.frequency,
                value: detail.value,
                foreign_buy: detail.foreign_buy,
                foreign_sell: detail.foreign_sell,
                net_foreign: detail.net_foreign,
                average_price: detail.average_price,
                market_state: detail.market_state,
                market_label: detail.market_label,
                source_date: detail.source_date,
                served_ts: detail.served_ts,
                analysis: analysis || null,
                ai: aiData || null,
              }}
              symbol={detail.symbol}
            />
          </section>

          {/* 9. Regulatory & Analytical Disclaimer */}
          <section aria-label="Informasi penting">
            <SignalDisclaimer />
          </section>
        </div>
      ) : (
        <StockNotFound symbol={normalizedTicker} />
      )}
    </AppShell>
  )
}
