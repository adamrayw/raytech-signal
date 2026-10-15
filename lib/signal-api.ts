// Raytech Signal Production API Layer

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_SIGNAL_API_URL || 'https://api.stock.raytech.cloud'

export interface StockSearchResultItem {
  symbol: string
  name: string
  market: string
  last_date?: string
}

export interface StockSearchResponse {
  query: string
  count: number
  results: StockSearchResultItem[]
}

export interface StockDetail {
  symbol: string
  name: string
  market: string
  currency: string
  price: number
  previous_close: number
  change: number
  change_percent: number
  open: number
  high: number
  low: number
  volume: number
  frequency: number
  value: number
  foreign_buy: number
  foreign_sell: number
  net_foreign: number
  average_price: number
  market_state: string
  market_label: string
  source_date: string
  served_ts: string
  no_trade_today: boolean
}

export interface StockHistoryPoint {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
  ema20?: number
  ema50?: number
}

export interface StockHistoryResponse {
  symbol: string
  period: string
  interval: string
  data: StockHistoryPoint[]
}

export interface StockAnalysis {
  symbol: string
  market: string
  price: number
  trend: 'bullish' | 'bearish' | 'neutral' | string
  momentum: 'positive' | 'negative' | 'neutral' | 'overbought' | 'oversold' | string
  rsi_14: number
  ema_20: number
  ema_50: number
  volume_ratio: number
  support: number
  resistance: number
  support_distance_percent: number
  resistance_distance_percent: number
}

export interface SignalAIFacts {
  structure: 'bullish' | 'bearish' | 'mixed' | string
  momentum: 'overbought' | 'oversold' | 'weak' | 'strong' | 'neutral' | string
  volume: 'high' | 'normal' | 'low' | string
  foreign_flow: 'net_buy' | 'net_sell' | 'neutral' | string
  market_state: string
  near_support: boolean
  near_resistance: boolean
}

export interface SignalAIMetrics {
  price: number
  previous_close: number
  rsi_14: number
  ema_20: number
  ema_50: number
  volume_ratio: number
  support: number
  resistance: number
  support_distance_percent: number
  resistance_distance_percent: number
  net_foreign: number
  foreign_buy: number
  foreign_sell: number
}

export interface SignalAIAnalysis {
  ringkasan: string
  kondisi_pasar: string
  momentum: string
  level_penting: string
  foreign_flow: string
  skenario_bullish: string
  skenario_netral: string
  skenario_bearish: string
  risiko: string[]
}

export interface SignalAIResponse {
  symbol: string
  source_date: string
  generated_at: number
  model?: string
  ai_assisted: boolean
  ai_fallback: boolean
  facts: SignalAIFacts
  metrics: SignalAIMetrics
  analysis: SignalAIAnalysis
  disclaimer: string
  cached?: boolean
}

export type SupportedPeriod = '1mo' | '3mo' | '6mo' | '1y'

export const PERIOD_MAP: Record<string, SupportedPeriod> = {
  '1B': '1mo',
  '3B': '3mo',
  '6B': '6mo',
  '1T': '1y',
}

export const REVERSE_PERIOD_MAP: Record<SupportedPeriod, string> = {
  '1mo': '1B',
  '3mo': '3B',
  '6mo': '6B',
  '1y': '1T',
}

// In-memory cache to prevent duplicate fetches across renders
const memoryCache = new Map<string, { data: unknown; timestamp: number }>()
const CACHE_TTL_MS = 30000 // 30 seconds

function getCached<T>(key: string): T | null {
  const item = memoryCache.get(key)
  if (!item) return null
  if (Date.now() - item.timestamp > CACHE_TTL_MS) {
    memoryCache.delete(key)
    return null
  }
  return item.data as T
}

function setCached<T>(key: string, data: T) {
  memoryCache.set(key, { data, timestamp: Date.now() })
}

export type CurrentUser = {
  id: number
  email: string
  name: string | null
  avatar_url: string | null
}

export type WatchlistItem = {
  id: number
  symbol: string
  created_at: string
}

export type WatchlistResponse = {
  count: number
  items: WatchlistItem[]
}

export interface MarketMoverItem {
  code: string
  last_price: number
  change: number
  change_pct: number
  freq: number
  lot: number
  value: number
}

export interface MarketMoversResponse {
  by: string
  gainers: MarketMoverItem[]
  losers: MarketMoverItem[]
}

export interface MarketQuoteItem {
  code: string
  last_price: number
  freq: number
  lot: number
  value: number
  change: number
  change_pct: number
  data_ts: string
  quote_age_ms: number
}

export interface MarketQuotesResponse {
  count: number
  stocks: Record<string, MarketQuoteItem>
  market: {
    status: string
    label: string
    session: number
    session_end: string
  }
}

export interface MarketScreenerItem {
  symbol: string
  name: string
  category: string
  wr_event: number | null
  potential: number | null
  drawdown: number | null
  note: string | null
}

export interface MarketScreenerResponse {
  date: string
  source?: string
  signals: MarketScreenerItem[]
  cached_for_seconds?: number
}

// Custom API Error
export class SignalApiError extends Error {
  status: number
  detail?: string

  constructor(message: string, status: number, detail?: string) {
    super(message)
    this.name = 'SignalApiError'
    this.status = status
    this.detail = detail
  }
}

export type HistoryPeriod = SupportedPeriod
export const ApiError = SignalApiError
export type ApiError = SignalApiError

// Helper to calculate EMA client-side from actual history closes
export function calculateEmaSeries(prices: number[], period: number): (number | undefined)[] {
  if (prices.length < period) {
    return prices.map(() => undefined)
  }

  const k = 2 / (period + 1)
  const emas: (number | undefined)[] = []

  // First period points: calculate initial SMA
  let sum = 0
  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      sum += prices[i]
      emas.push(undefined)
    } else if (i === period - 1) {
      sum += prices[i]
      const initialSma = sum / period
      emas.push(Math.round(initialSma * 100) / 100)
    } else {
      const prevEma = emas[i - 1]!
      const currentEma = prices[i] * k + prevEma * (1 - k)
      emas.push(Math.round(currentEma * 100) / 100)
    }
  }

  return emas
}

// 1. Health check
export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
    if (!res.ok) return false
    const data = await res.json()
    return data?.status === 'ok'
  } catch {
    return false
  }
}

// 2. Search stocks
export async function searchStocksApi(query: string): Promise<StockSearchResultItem[]> {
  const trimmed = query.trim()
  if (!trimmed || trimmed.length < 2) return []

  const cacheKey = `search:${trimmed.toLowerCase()}`
  const cached = getCached<StockSearchResultItem[]>(cacheKey)
  if (cached) return cached

  try {
    const res = await fetch(
      `${API_BASE_URL}/stocks/search?q=${encodeURIComponent(trimmed)}`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      }
    )

    if (!res.ok) {
      throw new SignalApiError('Gagal mencari saham', res.status)
    }

    const data: StockSearchResponse = await res.json()
    const results = (data.results || []).slice(0, 8)
    setCached(cacheKey, results)
    return results
  } catch (error) {
    if (error instanceof SignalApiError) throw error
    throw new SignalApiError('Gagal terhubung ke Raytech Signal API', 0)
  }
}

// 3. Stock detail
export async function getStockDetailApi(symbol: string): Promise<StockDetail> {
  const normalized = symbol.trim().toUpperCase()
  const cacheKey = `stock:${normalized}`
  const cached = getCached<StockDetail>(cacheKey)
  if (cached) return cached

  try {
    const res = await fetch(`${API_BASE_URL}/stocks/${encodeURIComponent(normalized)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })

    if (res.status === 404) {
      throw new SignalApiError('Data saham ini belum tersedia.', 404)
    }

    if (res.status === 503) {
      throw new SignalApiError(
        'Layanan data pasar sedang tidak tersedia. Coba beberapa saat lagi.',
        503
      )
    }

    if (!res.ok) {
      let detailMsg = ''
      try {
        const errJson = await res.json()
        detailMsg = errJson.detail || ''
      } catch {
        // ignore json error
      }
      throw new SignalApiError(
        detailMsg || 'Gagal memuat data saham dari API.',
        res.status,
        detailMsg
      )
    }

    const data: StockDetail = await res.json()
    setCached(cacheKey, data)
    return data
  } catch (error) {
    if (error instanceof SignalApiError) throw error
    throw new SignalApiError('Gagal terhubung ke Raytech Signal API', 0)
  }
}

// 4. Stock history
export async function getStockHistoryApi(
  symbol: string,
  period: SupportedPeriod = '1mo'
): Promise<StockHistoryPoint[]> {
  const normalized = symbol.trim().toUpperCase()
  const cacheKey = `history:${normalized}:${period}`
  const cached = getCached<StockHistoryPoint[]>(cacheKey)
  if (cached) return cached

  try {
    const res = await fetch(
      `${API_BASE_URL}/stocks/${encodeURIComponent(normalized)}/history?period=${period}&interval=1d`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      }
    )

    if (!res.ok) {
      throw new SignalApiError('Gagal memuat riwayat harga', res.status)
    }

    const json: StockHistoryResponse = await res.json()
    const points = json.data || []

    // Calculate real EMA20 and EMA50 on client
    const closes = points.map((p) => p.close)
    const ema20s = calculateEmaSeries(closes, 20)
    const ema50s = calculateEmaSeries(closes, 50)

    const enhancedPoints: StockHistoryPoint[] = points.map((p, idx) => ({
      ...p,
      ema20: ema20s[idx],
      ema50: ema50s[idx],
    }))

    setCached(cacheKey, enhancedPoints)
    return enhancedPoints
  } catch (error) {
    if (error instanceof SignalApiError) throw error
    throw new SignalApiError('Gagal terhubung ke Raytech Signal API', 0)
  }
}

// 5. Stock technical analysis
export async function getStockAnalysisApi(symbol: string): Promise<StockAnalysis> {
  const normalized = symbol.trim().toUpperCase()
  const cacheKey = `analysis:${normalized}`
  const cached = getCached<StockAnalysis>(cacheKey)
  if (cached) return cached

  try {
    const res = await fetch(
      `${API_BASE_URL}/stocks/${encodeURIComponent(normalized)}/analysis`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      }
    )

    if (!res.ok) {
      throw new SignalApiError('Gagal memuat analisis teknikal', res.status)
    }

    const data: StockAnalysis = await res.json()
    setCached(cacheKey, data)
    return data
  } catch (error) {
    if (error instanceof SignalApiError) throw error
    throw new SignalApiError('Gagal terhubung ke Raytech Signal API', 0)
  }
}

// 6. Stock Signal AI analysis
export async function getStockAI(symbol: string): Promise<SignalAIResponse> {
  const normalized = symbol.trim().toUpperCase()
  const cacheKey = `ai:${normalized}`
  const cached = getCached<SignalAIResponse>(cacheKey)
  if (cached) return cached

  try {
    const res = await fetch(
      `${API_BASE_URL}/stocks/${encodeURIComponent(normalized)}/ai`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      }
    )

    if (!res.ok) {
      throw new SignalApiError('Gagal memuat analisis Signal AI', res.status)
    }

    const data: SignalAIResponse = await res.json()
    setCached(cacheKey, data)
    return data
  } catch (error) {
    if (error instanceof SignalApiError) throw error
    throw new SignalApiError('Gagal terhubung ke Raytech Signal AI API', 0)
  }
}

export const getStockAIApi = getStockAI

// 7. Global market status (IDX)
export interface MarketStatusInfo {
  state: 'open' | 'closed'
  label: string
  isOpen: boolean
}

export async function getMarketStatus(): Promise<MarketStatusInfo> {
  const cacheKey = 'market:status'
  const cached = getCached<MarketStatusInfo>(cacheKey)
  if (cached) return cached

  try {
    const detail = await getStockDetailApi('BBCA')
    const isOpen = detail.market_state?.toLowerCase() === 'open'
    const status: MarketStatusInfo = {
      state: isOpen ? 'open' : 'closed',
      label: detail.market_label || (isOpen ? 'Pasar buka' : 'Market tutup'),
      isOpen,
    }
    setCached(cacheKey, status)
    return status
  } catch {
    let isOpen = false
    try {
      const jakartaTimeStr = new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })
      const jakartaDate = new Date(jakartaTimeStr)
      const day = jakartaDate.getDay()
      const totalMinutes = jakartaDate.getHours() * 60 + jakartaDate.getMinutes()

      if (day >= 1 && day <= 4) {
        isOpen = (totalMinutes >= 540 && totalMinutes <= 720) || (totalMinutes >= 810 && totalMinutes <= 950)
      } else if (day === 5) {
        isOpen = (totalMinutes >= 540 && totalMinutes <= 690) || (totalMinutes >= 840 && totalMinutes <= 950)
      }
    } catch {
      isOpen = false
    }

    const fallbackStatus: MarketStatusInfo = {
      state: isOpen ? 'open' : 'closed',
      label: isOpen ? 'Pasar buka' : 'Market tutup',
      isOpen,
    }
    return fallbackStatus
  }
}

// 8. Auth API Functions
export async function getCurrentUser(): Promise<CurrentUser | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/me`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'include',
      cache: 'no-store',
    })

    if (res.status === 401) {
      return null
    }

    if (!res.ok) {
      return null
    }

    const data: CurrentUser = await res.json()
    return data
  } catch {
    return null
  }
}

export async function logout(): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    })
  } catch (err) {
    console.warn('Gagal memanggil endpoint logout:', err)
  }
}

// 9. Watchlist API Functions
export async function getWatchlist(): Promise<WatchlistResponse> {
  const res = await fetch(`${API_BASE_URL}/watchlist`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'include',
    cache: 'no-store',
  })

  if (res.status === 401) {
    throw new SignalApiError('Belum masuk', 401)
  }

  if (!res.ok) {
    throw new SignalApiError('Gagal memuat watchlist', res.status)
  }

  const data: WatchlistResponse = await res.json()
  return data
}

export async function addToWatchlist(symbol: string): Promise<void> {
  const normalized = symbol.trim().toUpperCase()
  const res = await fetch(`${API_BASE_URL}/watchlist/${encodeURIComponent(normalized)}`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    credentials: 'include',
  })

  if (res.status === 401) {
    throw new SignalApiError('Belum masuk', 401)
  }

  if (!res.ok) {
    let detail = ''
    try {
      const err = await res.json()
      detail = err.detail || ''
    } catch {
      // ignore
    }
    throw new SignalApiError(detail || 'Gagal menambahkan ke watchlist', res.status, detail)
  }
}

export async function removeFromWatchlist(symbol: string): Promise<void> {
  const normalized = symbol.trim().toUpperCase()
  const res = await fetch(`${API_BASE_URL}/watchlist/${encodeURIComponent(normalized)}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
    credentials: 'include',
  })

  if (res.status === 401) {
    throw new SignalApiError('Belum masuk', 401)
  }

  if (!res.ok) {
    let detail = ''
    try {
      const err = await res.json()
      detail = err.detail || ''
    } catch {
      // ignore
    }
    throw new SignalApiError(detail || 'Gagal menghapus dari watchlist', res.status, detail)
  }
}

// 10. Market Movers API
export async function getMarketMoversApi(): Promise<MarketMoversResponse> {
  const cacheKey = 'market:movers'
  const cached = getCached<MarketMoversResponse>(cacheKey)
  if (cached) return cached

  try {
    const res = await fetch(`${API_BASE_URL}/market/movers`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })

    if (!res.ok) {
      throw new SignalApiError('Data penggerak pasar sedang tidak tersedia.', res.status)
    }

    const data: MarketMoversResponse = await res.json()
    setCached(cacheKey, data)
    return data
  } catch (error) {
    if (error instanceof SignalApiError) throw error
    throw new SignalApiError('Data penggerak pasar sedang tidak tersedia.', 0)
  }
}

// 11. Market Quotes API (Batch quotes)
export async function getMarketQuotesApi(
  codes: string[] = ['BBCA', 'BBRI', 'BMRI', 'BBNI', 'TLKM', 'ASII', 'ICBP', 'UNVR']
): Promise<MarketQuotesResponse> {
  const codesParam = codes.map((c) => c.trim().toUpperCase()).join(',')
  const cacheKey = `market:quotes:${codesParam}`
  const cached = getCached<MarketQuotesResponse>(cacheKey)
  if (cached) return cached

  try {
    const res = await fetch(
      `${API_BASE_URL}/market/quotes?codes=${encodeURIComponent(codesParam)}`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      }
    )

    if (!res.ok) {
      throw new SignalApiError('Market Watch sedang tidak dapat dimuat.', res.status)
    }

    const data: MarketQuotesResponse = await res.json()
    setCached(cacheKey, data)
    return data
  } catch (error) {
    if (error instanceof SignalApiError) throw error
    throw new SignalApiError('Market Watch sedang tidak dapat dimuat.', 0)
  }
}

// 12. Market Screener API
export async function getMarketScreenerApi(): Promise<MarketScreenerResponse> {
  const cacheKey = 'market:screener'
  const cached = getCached<MarketScreenerResponse>(cacheKey)
  if (cached) return cached

  try {
    const res = await fetch(`${API_BASE_URL}/market/screener`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })

    if (!res.ok) {
      throw new SignalApiError('Sinyal screener sedang tidak tersedia.', res.status)
    }

    const data: MarketScreenerResponse = await res.json()
    setCached(cacheKey, data)
    return data
  } catch (error) {
    if (error instanceof SignalApiError) throw error
    throw new SignalApiError('Sinyal screener sedang tidak tersedia.', 0)
  }
}

// Screener Helpers
export function cleanScreenerCategory(category: string): string {
  if (!category) return ''
  // Strip emojis, symbols, and leading/trailing spaces
  return category.replace(/[^\p{L}\p{N}\s-]/gu, '').trim()
}

export function formatScreenerPercent(val: number | null | undefined, forceSign = false): string {
  if (val === null || val === undefined || isNaN(val)) return '—'
  const isInt = val % 1 === 0
  const formatted = formatStockDecimal(Math.abs(val), isInt ? 0 : 1)
  if (val > 0) return forceSign ? `+${formatted}%` : `${formatted}%`
  if (val < 0) return `-${formatted}%`
  return `${formatted}%`
}

// Formatting utilities (Indonesian formatting)
export function formatStockPrice(price: number | undefined | null): string {
  if (price === undefined || price === null || isNaN(price)) return '—'
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(price)
}

export function formatStockDecimal(val: number | undefined | null, decimals = 2): string {
  if (val === undefined || val === null || isNaN(val)) return '—'
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val)
}

export function formatStockPercent(percent: number | undefined | null): string {
  if (percent === undefined || percent === null || isNaN(percent)) return '0,00%'
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(percent))

  if (percent > 0) return `+${formatted}%`
  if (percent < 0) return `-${formatted}%`
  return `${formatted}%`
}

export function formatLargeVolume(vol: number | undefined | null): string {
  if (!vol || isNaN(vol)) return '0'
  const abs = Math.abs(vol)
  if (abs >= 1_000_000_000) {
    const val = vol / 1_000_000_000
    return `${formatStockDecimal(val, 2)} M`
  }
  if (abs >= 1_000_000) {
    const val = vol / 1_000_000
    return `${formatStockDecimal(val, 2)} jt`
  }
  if (abs >= 1_000) {
    const val = vol / 1_000
    return `${formatStockDecimal(val, 1)} rb`
  }
  return formatStockPrice(vol)
}

export function formatTransactionValue(val: number | undefined | null): string {
  if (!val || isNaN(val)) return 'Rp0'
  const abs = Math.abs(val)
  if (abs >= 1_000_000_000_000) {
    const t = val / 1_000_000_000_000
    return `Rp${formatStockDecimal(t, 2)} T`
  }
  if (abs >= 1_000_000_000) {
    const m = val / 1_000_000_000
    return `Rp${formatStockDecimal(m, 2)} M`
  }
  if (abs >= 1_000_000) {
    const jt = val / 1_000_000
    return `Rp${formatStockDecimal(jt, 2)} jt`
  }
  return `Rp${formatStockPrice(val)}`
}

export function formatNetForeign(netForeign: number | undefined | null): {
  text: string
  label: string
  isPositive: boolean
  isNeutral: boolean
} {
  if (netForeign === undefined || netForeign === null || netForeign === 0) {
    return {
      text: '0',
      label: 'Netral',
      isPositive: false,
      isNeutral: true,
    }
  }

  const isPositive = netForeign > 0
  const formattedVol = formatLargeVolume(Math.abs(netForeign))
  const sign = isPositive ? '+' : '-'

  return {
    text: `${sign}${formattedVol}`,
    label: isPositive ? 'Net buy asing' : 'Net sell asing',
    isPositive,
    isNeutral: false,
  }
}

export function formatIndonesianDate(dateStr: string | undefined): string {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d)
  } catch {
    return dateStr
  }
}
