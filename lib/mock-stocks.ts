import {
  Stock,
  MarketIndexItem,
  MarketMoverItem,
  SignalPickItem,
  RecentAnalysisItem,
  TimeFrame,
  ChartPoint,
} from './types'

// Helper to generate realistic chart points for timeframes
function generateHistoricalPoints(
  basePrice: number,
  pointsCount: number,
  volatility: number,
  trendDirection: 'up' | 'flat' | 'down',
  timeframe: TimeFrame
): ChartPoint[] {
  const points: ChartPoint[] = []
  let current = basePrice * (trendDirection === 'up' ? 0.92 : trendDirection === 'down' ? 1.08 : 0.98)
  const now = new Date('2026-10-13T14:32:00Z')

  for (let i = 0; i < pointsCount; i++) {
    const fraction = i / (pointsCount - 1)
    const drift = trendDirection === 'up' ? 0.0015 : trendDirection === 'down' ? -0.0015 : 0
    const noise = Math.sin((i + 3) * 1.8) * volatility + Math.cos((i + 7) * 0.9) * (volatility * 0.6)
    
    if (i === pointsCount - 1) {
      current = basePrice
    } else {
      current = current * (1 + drift) + noise
    }

    let dateLabel = ''
    let timeLabel: string | undefined = undefined

    if (timeframe === '1D') {
      const minutesAgo = (pointsCount - 1 - i) * 6
      const d = new Date(now.getTime() - minutesAgo * 60 * 1000)
      const hh = String(d.getUTCHours() + 7).padStart(2, '0')
      const mm = String(d.getUTCMinutes()).padStart(2, '0')
      dateLabel = `${hh}:${mm}`
      timeLabel = `${hh}:${mm} WIB`
    } else if (timeframe === '1W') {
      const daysAgo = (pointsCount - 1 - i) * 0.25
      const d = new Date(now.getTime() - daysAgo * 24 * 3600 * 1000)
      dateLabel = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' })
    } else if (timeframe === '1M') {
      const daysAgo = pointsCount - 1 - i
      const d = new Date(now.getTime() - daysAgo * 24 * 3600 * 1000)
      dateLabel = d.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })
    } else if (timeframe === '3M') {
      const daysAgo = (pointsCount - 1 - i) * 3
      const d = new Date(now.getTime() - daysAgo * 24 * 3600 * 1000)
      dateLabel = d.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })
    } else if (timeframe === '6M') {
      const daysAgo = (pointsCount - 1 - i) * 6
      const d = new Date(now.getTime() - daysAgo * 24 * 3600 * 1000)
      dateLabel = d.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })
    } else {
      const daysAgo = (pointsCount - 1 - i) * 12
      const d = new Date(now.getTime() - daysAgo * 24 * 3600 * 1000)
      dateLabel = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })
    }

    points.push({
      date: dateLabel,
      time: timeLabel,
      price: Math.round(current),
      volume: Math.round(15000 + Math.abs(Math.sin(i * 2)) * 30000),
      ema20: Math.round(current * 0.985),
      ema50: Math.round(current * 0.97),
    })
  }

  if (points.length > 0) {
    points[points.length - 1].price = basePrice
  }

  return points
}

function buildChartSet(basePrice: number, volatility: number, trend: 'up' | 'flat' | 'down'): Record<TimeFrame, ChartPoint[]> {
  return {
    '1D': generateHistoricalPoints(basePrice, 28, volatility * 0.6, trend, '1D'),
    '1W': generateHistoricalPoints(basePrice, 28, volatility * 0.9, trend, '1W'),
    '1M': generateHistoricalPoints(basePrice, 30, volatility * 1.2, trend, '1M'),
    '3M': generateHistoricalPoints(basePrice, 32, volatility * 1.6, trend, '3M'),
    '6M': generateHistoricalPoints(basePrice, 32, volatility * 2.0, trend, '6M'),
    '1Y': generateHistoricalPoints(basePrice, 36, volatility * 2.5, trend, '1Y'),
  }
}

export const MOCK_STOCKS: Record<string, Stock> = {
  BBCA: {
    symbol: 'BBCA',
    name: 'Bank Central Asia Tbk',
    market: 'IDX',
    sector: 'Keuangan',
    price: 9450,
    change: 100,
    changePercent: 1.07,
    trend: 'bullish',
    momentum: 'positive',
    rsi: 61.5,
    ema20: 9315,
    ema50: 9100,
    support: 9250,
    resistance: 9650,
    volumeRatio: 1.23,
    high: 9475,
    low: 9325,
    volume: '84,2 jt',
    avgVolume: '68,5 jt',
    lastUpdated: '14:32 WIB',
    marketStatus: 'OPEN',
    chartData: buildChartSet(9450, 24, 'up'),
    technicalInterpretation: {
      priceVsEma20: {
        status: 'Positif',
        detail: 'Harga > EMA20 (+1,45% di atas rata-rata jangka pendek)',
      },
      emaStructure: {
        status: 'Struktur bullish',
        detail: 'EMA20 (9.315) > EMA50 (9.100) dengan jarak melebar',
      },
      rsiContext: {
        value: 61.5,
        label: 'Momentum sehat · Belum overbought (<70)',
      },
      volumeContext: {
        ratio: 1.23,
        label: '1,23x rata-rata · Partisipasi pasar di atas normal',
      },
      supportDistance: -2.12,
      resistanceDistance: 2.12,
    },
    analysis: {
      marketContext:
        'BBCA masih menunjukkan struktur jangka pendek yang cukup positif dengan harga bertahan di atas EMA20 dan EMA50. Momentum masih positif, sementara harga mulai mendekati area resistance.',
      momentum:
        'RSI masih berada di bawah area overbought, menandakan momentum positif tanpa perpanjangan yang ekstrem.',
      keyLevels: {
        support: 9250,
        resistance: 9650,
      },
    },
    scenarios: {
      bullish: {
        title: 'Skenario bullish',
        type: 'bullish',
        trigger: 'Tembus dan bertahan di atas 9.650',
        context:
          'Peluang kelanjutan tren bisa meningkat jika breakout didukung volume yang lebih kuat.',
      },
      neutral: {
        title: 'Skenario netral',
        type: 'neutral',
        range: '9.300–9.650',
        context:
          'Harga berpotensi bergerak konsolidasi sambil menunggu konfirmasi arah yang lebih jelas.',
      },
      bearish: {
        title: 'Skenario bearish',
        type: 'bearish',
        trigger: 'Turun di bawah 9.250',
        context:
          'Jika support ditembus, struktur jangka pendek bisa mulai melemah.',
      },
    },
    risks: [
      'Harga mulai mendekati area resistance utama (9.650).',
      'Konfirmasi volume masih tergolong moderat dibanding breakout sebelumnya.',
      'Pelemahan IHSG dapat mengurangi peluang kelanjutan tren.',
      'Kondisi pasar bisa berubah cepat menjelang penutupan mingguan.',
    ],
    confidenceMatrix: {
      dataQuality: 'Baik',
      signalClarity: 'Sedang',
      marketStructure: 'Terdefinisi',
    },
    structuredPayload: {
      symbol: 'BBCA',
      market: 'IDX',
      price: 9450,
      change_percent: 1.07,
      trend: 'bullish',
      rsi_14: 61.5,
      ema_20: 9315,
      ema_50: 9100,
      volume_ratio: 1.23,
      support: 9250,
      resistance: 9650,
    },
  },

  BBRI: {
    symbol: 'BBRI',
    name: 'Bank Rakyat Indonesia Tbk',
    market: 'IDX',
    sector: 'Keuangan',
    price: 4180,
    change: 30,
    changePercent: 0.72,
    trend: 'neutral',
    momentum: 'neutral',
    rsi: 54.2,
    ema20: 4140,
    ema50: 4195,
    support: 4050,
    resistance: 4280,
    volumeRatio: 1.82,
    high: 4210,
    low: 4120,
    volume: '142,8 jt',
    avgVolume: '78,5 jt',
    lastUpdated: '14:32 WIB',
    marketStatus: 'OPEN',
    chartData: buildChartSet(4180, 16, 'flat'),
    technicalInterpretation: {
      priceVsEma20: {
        status: 'Positif',
        detail: 'Harga > EMA20 (+0,97% di atas rata-rata)',
      },
      emaStructure: {
        status: 'Struktur netral',
        detail: 'EMA20 mendekati EMA50; menunggu konfirmasi arah',
      },
      rsiContext: {
        value: 54.2,
        label: 'Momentum seimbang · Berada di zona netral',
      },
      volumeContext: {
        ratio: 1.82,
        label: '1,82x rata-rata · Terdeteksi ekspansi volume signifikan',
      },
      supportDistance: -3.11,
      resistanceDistance: 2.39,
    },
    analysis: {
      marketContext:
        'BBRI mengalami peningkatan volume transaksi saat bergerak di dalam area konsolidasi antara 4.050 dan 4.280.',
      momentum:
        'RSI berada di posisi 54,2, mencerminkan keseimbangan antara tekanan beli dan jual.',
      keyLevels: {
        support: 4050,
        resistance: 4280,
      },
    },
    scenarios: {
      bullish: {
        title: 'Skenario bullish',
        type: 'bullish',
        trigger: 'Tembus dan bertahan di atas 4.280 dengan volume > 1,5x rata-rata',
        context:
          'Penutupan di atas 4.280 dapat mengonfirmasi akhir konsolidasi menuju target 4.400.',
      },
      neutral: {
        title: 'Skenario netral',
        type: 'neutral',
        range: '4.100–4.250',
        context:
          'Harga masih berpotensi bergerak konsolidasi selama belum ada konfirmasi arah yang lebih jelas.',
      },
      bearish: {
        title: 'Skenario bearish',
        type: 'bearish',
        trigger: 'Turun di bawah support 4.050',
        context:
          'Jika support 4.050 ditembus, harga berpotensi menguji level psikologis 4.000.',
      },
    },
    risks: [
      'Area pasokan tebal masih terkonsentrasi di rentang 4.280 hingga 4.350.',
      'Fluktuasi arus modal asing pada perbankan besar bisa membatasi kenaikan intraday.',
    ],
    confidenceMatrix: {
      dataQuality: 'Baik',
      signalClarity: 'Sedang',
      marketStructure: 'Berkembang',
    },
    structuredPayload: {
      symbol: 'BBRI',
      market: 'IDX',
      price: 4180,
      change_percent: 0.72,
      trend: 'neutral',
      rsi_14: 54.2,
      ema_20: 4140,
      ema_50: 4195,
      volume_ratio: 1.82,
      support: 4050,
      resistance: 4280,
    },
  },

  BMRI: {
    symbol: 'BMRI',
    name: 'Bank Mandiri (Persero) Tbk',
    market: 'IDX',
    sector: 'Keuangan',
    price: 6225,
    change: 50,
    changePercent: 0.83,
    trend: 'bullish',
    momentum: 'positive',
    rsi: 58.7,
    ema20: 6150,
    ema50: 6020,
    support: 6050,
    resistance: 6375,
    volumeRatio: 1.22,
    high: 6250,
    low: 6175,
    volume: '62,4 jt',
    avgVolume: '51,1 jt',
    lastUpdated: '14:32 WIB',
    marketStatus: 'OPEN',
    chartData: buildChartSet(6225, 20, 'up'),
    technicalInterpretation: {
      priceVsEma20: {
        status: 'Positif',
        detail: 'Harga > EMA20 (+1,22% di atas support dinamis)',
      },
      emaStructure: {
        status: 'Struktur bullish',
        detail: 'EMA20 bertahan di atas EMA50 dengan kemiringan naik',
      },
      rsiContext: {
        value: 58.7,
        label: 'Momentum sehat · Belum overbought (<70)',
      },
      volumeContext: {
        ratio: 1.22,
        label: '1,22x rata-rata · Minat beli stabil',
      },
      supportDistance: -2.81,
      resistanceDistance: 2.41,
    },
    analysis: {
      marketContext:
        'BMRI masih menunjukkan struktur yang cukup positif dengan harga bertahan di atas EMA20 dan EMA50.',
      momentum:
        'Momentum masih sehat dan belum menunjukkan kondisi overbought.',
      keyLevels: {
        support: 6050,
        resistance: 6375,
      },
    },
    scenarios: {
      bullish: {
        title: 'Skenario bullish',
        type: 'bullish',
        trigger: 'Tembus dan bertahan di atas 6.375',
        context:
          'Peluang kelanjutan tren bisa meningkat jika breakout didukung volume yang lebih kuat.',
      },
      neutral: {
        title: 'Skenario netral',
        type: 'neutral',
        range: '6.050–6.375',
        context:
          'Harga masih berpotensi bergerak konsolidasi selama belum ada konfirmasi arah yang lebih jelas.',
      },
      bearish: {
        title: 'Skenario bearish',
        type: 'bearish',
        trigger: 'Turun di bawah 6.050',
        context:
          'Jika support ditembus, struktur jangka pendek bisa mulai melemah.',
      },
    },
    risks: [
      'Harga mulai mendekati area resistance.',
      'Konfirmasi volume masih terbatas.',
      'Pelemahan IHSG dapat menekan momentum lanjutan.',
    ],
    confidenceMatrix: {
      dataQuality: 'Baik',
      signalClarity: 'Sedang',
      marketStructure: 'Terdefinisi',
    },
    structuredPayload: {
      symbol: 'BMRI',
      market: 'IDX',
      price: 6225,
      change_percent: 0.83,
      trend: 'bullish',
      rsi_14: 58.7,
      ema_20: 6150,
      ema_50: 6020,
      volume_ratio: 1.22,
      support: 6050,
      resistance: 6375,
    },
  },

  TLKM: {
    symbol: 'TLKM',
    name: 'Telkom Indonesia Tbk',
    market: 'IDX',
    sector: 'Telekomunikasi',
    price: 2710,
    change: -30,
    changePercent: -1.10,
    trend: 'bearish',
    momentum: 'negative',
    rsi: 39.8,
    ema20: 2780,
    ema50: 2890,
    support: 2680,
    resistance: 2840,
    volumeRatio: 0.94,
    high: 2750,
    low: 2690,
    volume: '54,2 jt',
    avgVolume: '57,6 jt',
    lastUpdated: '14:32 WIB',
    marketStatus: 'OPEN',
    chartData: buildChartSet(2710, 15, 'down'),
    technicalInterpretation: {
      priceVsEma20: {
        status: 'Negatif',
        detail: 'Harga < EMA20 (-2,52% di bawah tren jangka pendek)',
      },
      emaStructure: {
        status: 'Struktur bearish',
        detail: 'EMA20 di bawah EMA50; kemiringan tren menurun',
      },
      rsiContext: {
        value: 39.8,
        label: 'Momentum lemah · Mendekati area oversold (<40)',
      },
      volumeContext: {
        ratio: 0.94,
        label: '0,94x rata-rata · Tekanan jual tanpa lonjakan volume ekstrem',
      },
      supportDistance: -1.11,
      resistanceDistance: 4.8,
    },
    analysis: {
      marketContext:
        'TLKM sedang menguji area support historis di kisaran 2.680. Rata-rata pergerakan jangka pendek dan menengah masih cenderung menurun.',
      momentum:
        'RSI mendekati level 40, menunjukkan tekanan jual mulai mendekati area jenuh jual.',
      keyLevels: {
        support: 2680,
        resistance: 2840,
      },
    },
    scenarios: {
      bullish: {
        title: 'Skenario bullish',
        type: 'bullish',
        trigger: 'Bertahan di atas 2.680 dan kembali ke atas 2.840',
        context:
          'Peluang technical rebound bisa terbuka jika area 2.680 berhasil dipertahankan pembeli.',
      },
      neutral: {
        title: 'Skenario netral',
        type: 'neutral',
        range: '2.680–2.760',
        context:
          'Harga berpotensi bergerak konsolidasi di sekitar area support.',
      },
      bearish: {
        title: 'Skenario bearish',
        type: 'bearish',
        trigger: 'Tembus di bawah support 2.680',
        context:
          'Jika support 2.680 gagal bertahan, risiko pelemahan menuju 2.550 bisa meningkat.',
      },
    },
    risks: [
      'Arus penjualan institusi asing masih membayangi pergerakan harga.',
      'Jika support 2.680 tertembus, tekanan jual lanjutan bisa terpicu.',
    ],
    confidenceMatrix: {
      dataQuality: 'Baik',
      signalClarity: 'Tinggi',
      marketStructure: 'Terdefinisi',
    },
    structuredPayload: {
      symbol: 'TLKM',
      market: 'IDX',
      price: 2710,
      change_percent: -1.10,
      trend: 'bearish',
      rsi_14: 39.8,
      ema_20: 2780,
      ema_50: 2890,
      volume_ratio: 0.94,
      support: 2680,
      resistance: 2840,
    },
  },

  ASII: {
    symbol: 'ASII',
    name: 'Astra International Tbk',
    market: 'IDX',
    sector: 'Konglomerasi / Otomotif',
    price: 4730,
    change: 30,
    changePercent: 0.64,
    trend: 'bullish',
    momentum: 'positive',
    rsi: 52.8,
    ema20: 4680,
    ema50: 4620,
    support: 4600,
    resistance: 4850,
    volumeRatio: 1.05,
    high: 4760,
    low: 4690,
    volume: '38,1 jt',
    avgVolume: '36,3 jt',
    lastUpdated: '14:32 WIB',
    marketStatus: 'OPEN',
    chartData: buildChartSet(4730, 18, 'up'),
    technicalInterpretation: {
      priceVsEma20: {
        status: 'Positif',
        detail: 'Harga > EMA20 (+1,07% di atas rata-rata 20 hari)',
      },
      emaStructure: {
        status: 'Struktur bullish',
        detail: 'EMA20 berada di atas EMA50; struktur pemulihan terjaga',
      },
      rsiContext: {
        value: 52.8,
        label: 'Momentum stabil · Ruang kenaikan masih memadai',
      },
      volumeContext: {
        ratio: 1.05,
        label: '1,05x rata-rata · Likuiditas normal',
      },
      supportDistance: -2.75,
      resistanceDistance: 2.54,
    },
    analysis: {
      marketContext:
        'ASII membentuk basis pemulihan di atas 4.600 dengan harga bertahan di atas moving average jangka pendek.',
      momentum:
        'Indikator momentum berada di zona netral positif di bawah area resistance 4.850.',
      keyLevels: {
        support: 4600,
        resistance: 4850,
      },
    },
    scenarios: {
      bullish: {
        title: 'Skenario bullish',
        type: 'bullish',
        trigger: 'Tembus dan bertahan di atas 4.850',
        context:
          'Penutupan di atas 4.850 dapat mengonfirmasi pembalikan arah menuju 5.100.',
      },
      neutral: {
        title: 'Skenario netral',
        type: 'neutral',
        range: '4.650–4.800',
        context:
          'Akumulasi bertahap berpotensi berlanjut di rentang ini.',
      },
      bearish: {
        title: 'Skenario bearish',
        type: 'bearish',
        trigger: 'Turun di bawah 4.600',
        context:
          'Jika 4.600 tertembus, risiko retest ke area 4.480 dapat terjadi.',
      },
    },
    risks: [
      'Persaingan pasar otomotif domestik masih menjadi perhatian pelaku pasar.',
      'Fluktuasi harga komoditas memengaruhi kontribusi anak usaha alat berat.',
    ],
    confidenceMatrix: {
      dataQuality: 'Baik',
      signalClarity: 'Sedang',
      marketStructure: 'Terdefinisi',
    },
    structuredPayload: {
      symbol: 'ASII',
      market: 'IDX',
      price: 4730,
      change_percent: 0.64,
      trend: 'bullish',
      rsi_14: 52.8,
      ema_20: 4680,
      ema_50: 4620,
      volume_ratio: 1.05,
      support: 4600,
      resistance: 4850,
    },
  },

  GOTO: {
    symbol: 'GOTO',
    name: 'GoTo Gojek Tokopedia Tbk',
    market: 'IDX',
    sector: 'Teknologi',
    price: 63,
    change: -1,
    changePercent: -0.94,
    trend: 'neutral',
    momentum: 'neutral',
    rsi: 48.1,
    ema20: 64,
    ema50: 65,
    support: 58,
    resistance: 70,
    volumeRatio: 1.15,
    high: 65,
    low: 62,
    volume: '1,24 M',
    avgVolume: '1,08 M',
    lastUpdated: '14:32 WIB',
    marketStatus: 'OPEN',
    chartData: buildChartSet(63, 1.2, 'flat'),
    technicalInterpretation: {
      priceVsEma20: {
        status: 'Netral',
        detail: 'Harga bergerak dalam rentang 1 tick di sekitar EMA20',
      },
      emaStructure: {
        status: 'Struktur netral',
        detail: 'Rata-rata bergerak mendatar, mengindikasikan fase sideways',
      },
      rsiContext: {
        value: 48.1,
        label: 'Momentum seimbang · Berada di sekitar level 50',
      },
      volumeContext: {
        ratio: 1.15,
        label: '1,15x rata-rata · Transaksi harian tetap tinggi',
      },
      supportDistance: -7.94,
      resistanceDistance: 11.11,
    },
    analysis: {
      marketContext:
        'GOTO bergerak dalam koridor sempit antara 60 dan 68. Kompresi volatilitas rendah umumnya mendahului ekspansi arah.',
      momentum:
        'Momentum netral menunjukkan belum adanya tekanan dominan dari pembeli maupun penjual.',
      keyLevels: {
        support: 58,
        resistance: 70,
      },
    },
    scenarios: {
      bullish: {
        title: 'Skenario bullish',
        type: 'bullish',
        trigger: 'Tembus di atas 70 didukung volume besar (>2 miliar lembar)',
        context:
          'Kenaikan berkelanjutan di atas 70 mengonfirmasi keluar dari fase konsolidasi panjang.',
      },
      neutral: {
        title: 'Skenario netral',
        type: 'neutral',
        range: '60–66',
        context:
          'Pergerakan terbatas pada kisaran 60 hingga 66.',
      },
      bearish: {
        title: 'Skenario bearish',
        type: 'bearish',
        trigger: 'Turun di bawah 58',
        context:
          'Risiko menguji level 50 jika volume transaksi mulai melemah.',
      },
    },
    risks: [
      'Sensitivitas fraksi harga 1 IDR terhadap fluktuasi antrean beli/jual.',
      'Fokus pasar pada percepatan profitabilitas ekosistem.',
    ],
    confidenceMatrix: {
      dataQuality: 'Baik',
      signalClarity: 'Sedang',
      marketStructure: 'Berkembang',
    },
    structuredPayload: {
      symbol: 'GOTO',
      market: 'IDX',
      price: 63,
      change_percent: -0.94,
      trend: 'neutral',
      rsi_14: 48.1,
      ema_20: 64,
      ema_50: 65,
      volume_ratio: 1.15,
      support: 58,
      resistance: 70,
    },
  },

  UNVR: {
    symbol: 'UNVR',
    name: 'Unilever Indonesia Tbk',
    market: 'IDX',
    sector: 'Konsumer',
    price: 1910,
    change: -14,
    changePercent: -0.72,
    trend: 'bearish',
    momentum: 'negative',
    rsi: 42.3,
    ema20: 1960,
    ema50: 2040,
    support: 1850,
    resistance: 2020,
    volumeRatio: 0.88,
    high: 1935,
    low: 1900,
    volume: '18,4 jt',
    avgVolume: '20,9 jt',
    lastUpdated: '14:32 WIB',
    marketStatus: 'OPEN',
    chartData: buildChartSet(1910, 12, 'down'),
    technicalInterpretation: {
      priceVsEma20: {
        status: 'Negatif',
        detail: 'Harga < EMA20 (-2,55% di bawah rata-rata 20 hari)',
      },
      emaStructure: {
        status: 'Struktur bearish',
        detail: 'EMA20 di bawah EMA50; tren jangka menengah menurun',
      },
      rsiContext: {
        value: 42.3,
        label: 'Momentum tertahan · Belum ada sinyal pembalikan arah kuat',
      },
      volumeContext: {
        ratio: 0.88,
        label: '0,88x rata-rata · Minat transaksi di bawah rata-rata',
      },
      supportDistance: -3.14,
      resistanceDistance: 5.76,
    },
    analysis: {
      marketContext:
        'UNVR masih berada dalam struktur koreksi jangka menengah dan sedang menguji area minat beli di dekat 1.850.',
      momentum:
        'Momentum masih relatif lemah di tengah rotasi sektor pasar.',
      keyLevels: {
        support: 1850,
        resistance: 2020,
      },
    },
    scenarios: {
      bullish: {
        title: 'Skenario bullish',
        type: 'bullish',
        trigger: 'Kembali bertahan di atas 2.020',
        context:
          'Kenaikan di atas 2.020 diperlukan untuk mengonfirmasi potensi pembentukan dasar.',
      },
      neutral: {
        title: 'Skenario netral',
        type: 'neutral',
        range: '1.880–1.980',
        context:
          'Pergerakan konsolidasi menyamping di sekitar valuasi historis.',
      },
      bearish: {
        title: 'Skenario bearish',
        type: 'bearish',
        trigger: 'Turun di bawah 1.850',
        context:
          'Penembusan ke bawah 1.850 dapat membuka pengujian level terendah baru.',
      },
    },
    risks: [
      'Persaingan produk konsumer lokal yang semakin ketat.',
      'Rotasi portofolio institusi ke sektor dengan pertumbuhan lebih cepat.',
    ],
    confidenceMatrix: {
      dataQuality: 'Baik',
      signalClarity: 'Sedang',
      marketStructure: 'Terdefinisi',
    },
    structuredPayload: {
      symbol: 'UNVR',
      market: 'IDX',
      price: 1910,
      change_percent: -0.72,
      trend: 'bearish',
      rsi_14: 42.3,
      ema_20: 1960,
      ema_50: 2040,
      volume_ratio: 0.88,
      support: 1850,
      resistance: 2020,
    },
  },
}

export const MOCK_MARKET_OVERVIEW = {
  indices: [
    {
      name: 'IHSG',
      symbol: 'COMPOSITE',
      value: '7.245,61',
      change: '+44,60',
      changePercent: 0.62,
      isPositive: true,
    },
    {
      name: 'USD / IDR',
      symbol: 'USDIDR',
      value: '15.620',
      change: '-18,50',
      changePercent: -0.12,
      isPositive: false,
    },
  ] as MarketIndexItem[],
  marketStatus: 'OPEN' as const,
  lastUpdated: '14:32 WIB',
  marketName: 'IDX · Bursa Efek Indonesia',
}

export const MOCK_MARKET_MOVERS = {
  topMovers: [
    { symbol: 'BBCA', name: 'Bank Central Asia Tbk', changePercent: 1.07, price: 9450 },
    { symbol: 'BMRI', name: 'Bank Mandiri Tbk', changePercent: 0.83, price: 6225 },
    { symbol: 'ASII', name: 'Astra International Tbk', changePercent: 0.64, price: 4730 },
  ] as MarketMoverItem[],
  weakest: [
    { symbol: 'TLKM', name: 'Telkom Indonesia Tbk', changePercent: -1.10, price: 2710 },
    { symbol: 'GOTO', name: 'GoTo Gojek Tokopedia Tbk', changePercent: -0.94, price: 63 },
    { symbol: 'UNVR', name: 'Unilever Indonesia Tbk', changePercent: -0.72, price: 1910 },
  ] as MarketMoverItem[],
  mostActive: [
    { symbol: 'BBRI', name: 'Bank Rakyat Indonesia Tbk', changePercent: 0.72, price: 4180, volumeMultiplier: 1.8 },
    { symbol: 'BBCA', name: 'Bank Central Asia Tbk', changePercent: 1.07, price: 9450, volumeMultiplier: 1.3 },
    { symbol: 'BMRI', name: 'Bank Mandiri Tbk', changePercent: 0.83, price: 6225, volumeMultiplier: 1.2 },
  ] as MarketMoverItem[],
}

export const MOCK_SIGNAL_PICKS: SignalPickItem[] = [
  {
    symbol: 'BBCA',
    name: 'Bank Central Asia Tbk',
    condition: 'Mendekati resistance',
    trend: 'bullish',
    rsi: 61.5,
    price: 9450,
    changePercent: 1.07,
  },
  {
    symbol: 'BBRI',
    name: 'Bank Rakyat Indonesia Tbk',
    condition: 'Ekspansi volume',
    trend: 'neutral',
    rsi: 54.2,
    price: 4180,
    changePercent: 0.72,
  },
  {
    symbol: 'TLKM',
    name: 'Telkom Indonesia Tbk',
    condition: 'Menguji support',
    trend: 'bearish',
    rsi: 39.8,
    price: 2710,
    changePercent: -1.10,
  },
]

export const MOCK_RECENT_ANALYSIS: RecentAnalysisItem[] = [
  { symbol: 'BBCA', name: 'Bank Central Asia', bias: 'Bullish', time: '14:21', price: 9450, changePercent: 1.07 },
  { symbol: 'BMRI', name: 'Bank Mandiri', bias: 'Bullish', time: '13:47', price: 6225, changePercent: 0.83 },
  { symbol: 'TLKM', name: 'Telkom Indonesia', bias: 'Bearish', time: '12:32', price: 2710, changePercent: -1.10 },
  { symbol: 'ASII', name: 'Astra International', bias: 'Bullish', time: '11:15', price: 4730, changePercent: 0.64 },
]

export function getStock(symbol: string): Stock | null {
  const normalized = symbol.toUpperCase().trim()
  return MOCK_STOCKS[normalized] || null
}

export function searchStocks(query: string): Stock[] {
  const q = query.trim().toUpperCase()
  if (!q) return []
  return Object.values(MOCK_STOCKS)
    .filter(
      (s) =>
        s.symbol.toUpperCase().includes(q) ||
        s.name.toUpperCase().includes(q)
    )
    .slice(0, 5)
}
