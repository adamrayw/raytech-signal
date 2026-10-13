export type TimeFrame = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y'

export interface ChartPoint {
  date: string
  time?: string
  price: number
  volume?: number
  ema20?: number
  ema50?: number
}

export interface TechnicalInterpretation {
  priceVsEma20: {
    status: 'Positif' | 'Netral' | 'Negatif'
    detail: string
  }
  emaStructure: {
    status: 'Struktur bullish' | 'Struktur netral' | 'Struktur bearish'
    detail: string
  }
  rsiContext: {
    value: number
    label: string
  }
  volumeContext: {
    ratio: number
    label: string
  }
  supportDistance: number // percentage e.g. -2.12
  resistanceDistance: number // percentage e.g. +2.12
}

export interface ScenarioDetail {
  title: string
  type: 'bullish' | 'neutral' | 'bearish'
  trigger?: string
  range?: string
  context: string
}

export interface MarketScenarios {
  bullish: ScenarioDetail
  neutral: ScenarioDetail
  bearish: ScenarioDetail
}

export interface ConfidenceMatrix {
  dataQuality: 'Baik' | 'Sedang' | 'Rendah'
  signalClarity: 'Tinggi' | 'Sedang' | 'Rendah'
  marketStructure: 'Terdefinisi' | 'Berkembang' | 'Belum jelas'
}

export interface StockAnalysis {
  marketContext: string
  momentum: string
  keyLevels: {
    support: number
    resistance: number
  }
}

export interface StockMetrics {
  trend: 'bullish' | 'neutral' | 'bearish'
  momentum: 'positive' | 'neutral' | 'negative'
  rsi: number
  ema20: number
  ema50: number
  volumeRatio: number
  support: number
  resistance: number
  dayLow: number
  dayHigh: number
}

export interface Stock {
  symbol: string
  name: string
  market: 'IDX'
  sector: string
  price: number
  change: number
  changePercent: number
  trend: 'bullish' | 'neutral' | 'bearish'
  momentum: 'positive' | 'neutral' | 'negative'
  rsi: number
  ema20: number
  ema50: number
  support: number
  resistance: number
  volumeRatio: number
  high: number
  low: number
  volume: string
  avgVolume: string
  lastUpdated: string
  marketStatus: 'OPEN' | 'CLOSED'
  chartData: Record<TimeFrame, ChartPoint[]>
  technicalInterpretation: TechnicalInterpretation
  analysis: StockAnalysis
  scenarios: MarketScenarios
  risks: string[]
  confidenceMatrix: ConfidenceMatrix
  structuredPayload: Record<string, unknown>
}

export interface MarketIndexItem {
  name: string
  symbol: string
  value: string
  change: string
  changePercent: number
  isPositive: boolean
}

export interface MarketMoverItem {
  symbol: string
  name: string
  changePercent: number
  price: number
  volumeMultiplier?: number
}

export interface SignalPickItem {
  symbol: string
  name: string
  condition: string
  trend: 'bullish' | 'neutral' | 'bearish'
  rsi: number
  price: number
  changePercent: number
}

export interface RecentAnalysisItem {
  symbol: string
  name: string
  bias: 'Bullish' | 'Neutral' | 'Bearish'
  time: string
  price: number
  changePercent: number
}
