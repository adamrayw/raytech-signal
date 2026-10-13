// Helper to manage recently viewed stocks in localStorage

export interface RecentStockItem {
  symbol: string
  name: string
  price?: number
  changePercent?: number
  timestamp: number
}

const STORAGE_KEY = 'raytech_signal_recent_stocks'
const MAX_ITEMS = 5

export function getRecentlyViewedStocks(): RecentStockItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.slice(0, MAX_ITEMS)
    }
    return []
  } catch {
    return []
  }
}

export function saveRecentlyViewedStock(item: {
  symbol: string
  name: string
  price?: number
  changePercent?: number
}) {
  if (typeof window === 'undefined') return
  try {
    const existing = getRecentlyViewedStocks()
    const filtered = existing.filter(
      (s) => s.symbol.toUpperCase() !== item.symbol.toUpperCase()
    )
    const updated: RecentStockItem[] = [
      {
        symbol: item.symbol.toUpperCase(),
        name: item.name,
        price: item.price,
        changePercent: item.changePercent,
        timestamp: Date.now(),
      },
      ...filtered,
    ].slice(0, MAX_ITEMS)

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Ignore localStorage errors (e.g., storage quota or private mode)
  }
}
