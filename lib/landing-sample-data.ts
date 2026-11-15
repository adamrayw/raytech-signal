export interface LandingTickerSample {
  symbol: string
  price: number
  changePercent: number
}

export const LANDING_SAMPLE = {
  label: 'Contoh tampilan dengan data statis',
  freshnessLabel: 'Bukan harga pasar saat ini',
  stock: {
    symbol: 'BBCA',
    name: 'Bank Central Asia Tbk.',
    price: 5175,
    changePercent: 0.98,
    rsi14: 61.5,
    ema20: 5050,
    ema50: 4975,
    support: 5050,
    resistance: 5250,
    volume: 1_240_000,
    topBuyer: {
      code: 'KZ',
      name: 'CLSA Sekuritas',
      netValue: 42_800_000_000,
      averagePrice: 5120,
    },
    brokers: [
      { code: 'KZ', name: 'CLSA Sekuritas', netValue: 42_800_000_000, averagePrice: 5120 },
      { code: 'CC', name: 'Mandiri Sekuritas', netValue: 24_100_000_000, averagePrice: 5135 },
      { code: 'YU', name: 'CGS International', netValue: 18_500_000_000, averagePrice: 5110 },
    ],
    netForeign: 68_400_000_000,
  },
  tickers: [
    { symbol: 'BBCA', price: 5175, changePercent: 0.98 },
    { symbol: 'BBRI', price: 3080, changePercent: -0.96 },
    { symbol: 'BMRI', price: 5150, changePercent: 0.49 },
    { symbol: 'TLKM', price: 2840, changePercent: -0.7 },
    { symbol: 'ASII', price: 4980, changePercent: 1.22 },
    { symbol: 'BBNI', price: 4320, changePercent: 0.23 },
    { symbol: 'GOTO', price: 68, changePercent: 1.49 },
    { symbol: 'UNVR', price: 1595, changePercent: 0.63 },
  ] satisfies LandingTickerSample[],
} as const

const decimalFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
})

export function formatSamplePrice(value: number): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value)
}

export function formatSamplePercent(value: number): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}%`
}

export function formatSampleQuantity(value: number): string {
  const absolute = Math.abs(value)
  if (absolute >= 1_000_000_000_000) return `${decimalFormatter.format(value / 1_000_000_000_000)} Triliun`
  if (absolute >= 1_000_000_000) return `${decimalFormatter.format(value / 1_000_000_000)} Miliar`
  if (absolute >= 1_000_000) return `${decimalFormatter.format(value / 1_000_000)} Juta`
  if (absolute >= 1_000) return `${decimalFormatter.format(value / 1_000)} Ribu`
  return formatSamplePrice(value)
}

export function formatSampleRupiah(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : ''
  return `${sign}Rp${formatSampleQuantity(Math.abs(value))}`
}
