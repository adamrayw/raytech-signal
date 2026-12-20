'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import {
  X,
  RotateCcw,
  ArrowUp,
  Target,
  Scale,
  Building2,
  Globe,
  AlertCircle,
} from 'lucide-react'
import {
  StockDetail,
  StockAnalysis,
  SignalAIResponse,
  StockChatMessage,
  StockHistoryPoint,
  EntryPlan,
  postStockChatApi,
  getStockBrokerSummaryApi,
  formatStockPrice,
} from '@/lib/signal-api'
import { ChatMarkdown } from './chat-markdown'
import { EntryAnalysisProgress, EntryPlanCard } from './entry-plan'

type ChatMessage = StockChatMessage & { entryPlan?: EntryPlan | null }

const STYLE = `
@keyframes rtx-dt{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}
@keyframes rtx-fl{to{background-position:0 0,300% 0}}
@keyframes rtx-up{45%{transform:translateY(-14px);opacity:0}46%{transform:translateY(14px)}100%{transform:none;opacity:1}}
@keyframes rtx-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes rtx-in-r{from{opacity:0;transform:translate(20px,6px) scale(.95)}to{opacity:1;transform:none}}
.rtx-live{animation:rtx-dt 1.6s infinite}
.rtx-drawer-body{scrollbar-width:none;-ms-overflow-style:none}
.rtx-drawer-body::-webkit-scrollbar{display:none}
.rtx-input{border:1px solid transparent;background:linear-gradient(var(--panel-2),var(--panel-2)) padding-box,linear-gradient(var(--line),var(--line)) border-box}
.rtx-input:focus-within{background:linear-gradient(var(--panel-2),var(--panel-2)) padding-box,linear-gradient(90deg,var(--blue),var(--cyan),var(--cyan),var(--blue)) border-box;background-size:100% 100%,300% 100%;animation:rtx-fl 4s linear infinite}
.rtx-line{stroke-dasharray:200;stroke-dashoffset:200;transition:stroke-dashoffset 1.2s ease-out}
.rtx-line.rtx-go{stroke-dashoffset:0}
.rtx-area{opacity:0;transition:opacity .8s .9s}
.rtx-area.rtx-go{opacity:1}
.rtx-send-go{animation:rtx-up .45s ease-in}
.rtx-spark-line{stroke:var(--cyan);stroke-width:1.6;stroke-linejoin:round;fill:none}
.rtx-spark-area{fill:var(--cyan);fill-opacity:.15}
.rtx-spark-dot{fill:var(--cyan)}
.rtx-fi{opacity:0;transform:translateY(8px);transition:opacity .45s ease,transform .45s ease}
.rtx-fi.rtx-v{opacity:1;transform:none}
.rtx-in{animation:rtx-in .35s ease}
.rtx-in-r{animation:rtx-in-r .35s cubic-bezier(.2,.9,.3,1.2)}
`

const QUICK_PROMPTS = [
  {
    icon: Target,
    label: 'Kapan beli?',
    hint: 'Harga masuk & target',
    entry: true,
    prompt: 'Kapan sebaiknya beli',
  },
  {
    icon: Scale,
    label: 'Untung vs rugi',
    hint: 'Layak atau tidak',
    entry: false,
    prompt: 'Untung vs rugi',
  },
  {
    icon: Building2,
    label: 'Gerak bandar',
    hint: 'Beli atau buang barang',
    entry: false,
    prompt: 'Bandar lagi ngumpulin',
  },
  {
    icon: Globe,
    label: 'Dana asing',
    hint: 'Masuk atau keluar',
    entry: false,
    prompt: 'Dana asing di',
  },
] as const

function isEntryRequest(text: string): boolean {
  const value = text.toLowerCase()

  if (/kapan (sebaiknya |baiknya )?(beli|masuk|entry)/.test(value)) return true
  if (/(harga|titik|area) (masuk|entry)/.test(value)) return true
  if (value.includes('entry')) return true
  if (/\btp\b/.test(value)) return true
  if (/stop ?loss/.test(value)) return true
  if (/(rencana|plan)\s+(beli|entry)/.test(value)) return true
  if (/(saran|rekomendasi).*(beli|entry)/.test(value) && /(target|tp|stop)/.test(value)) {
    return true
  }

  return false
}

function AnimatedPrice({ target }: { target: number }) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    let frame = 0
    const start = performance.now()
    const duration = 1100

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(target * eased)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target])

  return <>{formatStockPrice(Math.round(value))}</>
}

function buildSparkline(points: number[]) {
  const usable = points.filter((value) => Number.isFinite(value) && value > 0)
  if (usable.length < 2) return null

  const width = 120
  const height = 44
  const pad = 4
  const min = Math.min(...usable)
  const max = Math.max(...usable)
  const range = max - min || 1
  const step = width / (usable.length - 1)

  const coords = usable.map((value, index) => {
    const x = index * step
    const y = pad + (1 - (value - min) / range) * (height - pad * 2)
    return [x, y] as const
  })

  const polyline = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `0,${height} ${polyline} ${width},${height}`
  const last = coords[coords.length - 1]

  return { width, height, polyline, area, lastX: last[0], lastY: last[1] }
}

function Sparkline({ points }: { points: number[] }) {
  const [drawn, setDrawn] = useState(false)
  const shape = useMemo(() => buildSparkline(points), [points])

  useEffect(() => {
    const timer = window.setTimeout(() => setDrawn(true), 250)
    return () => clearTimeout(timer)
  }, [])

  if (!shape) return null

  return (
    <svg
      width={shape.width}
      height={shape.height}
      viewBox={`0 0 ${shape.width} ${shape.height}`}
      aria-hidden="true"
      className="shrink-0"
    >
      <polygon
        className={`rtx-area rtx-spark-area${drawn ? ' rtx-go' : ''}`}
        points={shape.area}
      />
      <polyline
        className={`rtx-line rtx-spark-line${drawn ? ' rtx-go' : ''}`}
        points={shape.polyline}
      />
      <circle
        cx={shape.lastX}
        cy={shape.lastY}
        r="2.5"
        className={`rtx-spark-dot transition-opacity duration-500 ${drawn ? 'opacity-100' : 'opacity-0'}`}
      />
    </svg>
  )
}

function EmptyState({
  detail,
  analysis,
  brokerBias,
  historyPoints,
  onAsk,
  disabled,
}: {
  detail: StockDetail
  analysis: StockAnalysis | null
  brokerBias: 'akumulasi' | 'distribusi' | 'netral' | null
  historyPoints: number[]
  onAsk: (prompt: string, entry: boolean) => void
  disabled: boolean
}) {
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setRevealed(true), 80)
    return () => clearTimeout(timer)
  }, [])

  const change = detail.change_percent ?? 0
  const up = change >= 0
  const trend = (analysis?.trend || '').toLowerCase()
  const trendLabel = trend.includes('bull')
    ? 'Naik'
    : trend.includes('bear')
      ? 'Turun'
      : 'Sideways'
  const trendColor = trend.includes('bull')
    ? 'text-[var(--cyan)]'
    : trend.includes('bear')
      ? 'text-[var(--red)]'
      : 'text-[var(--text)]'

  const foreign = detail.net_foreign ?? 0
  const foreignLabel = foreign > 0 ? 'Masuk' : foreign < 0 ? 'Keluar' : 'Netral'
  const foreignColor =
    foreign > 0 ? 'text-[var(--cyan)]' : foreign < 0 ? 'text-[var(--red)]' : 'text-[var(--text)]'

  const biasLabel =
    brokerBias === 'akumulasi'
      ? 'Akumulasi'
      : brokerBias === 'distribusi'
        ? 'Distribusi'
        : brokerBias === 'netral'
          ? 'Netral'
          : '—'
  const biasColor =
    brokerBias === 'akumulasi'
      ? 'text-[var(--cyan)]'
      : brokerBias === 'distribusi'
        ? 'text-[var(--red)]'
        : 'text-[var(--text)]'

  const sparkPoints =
    historyPoints.length > 1
      ? historyPoints
      : detail.previous_close && detail.price
        ? [detail.previous_close, detail.open, detail.low, detail.high, detail.price]
        : []

  return (
    <div className="flex flex-col gap-2.5">
      <div
        className={`rounded-[10px] border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2.5 ${
          revealed ? 'rtx-in' : 'opacity-0'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] text-[var(--muted)]">{detail.name}</div>
            <div className="text-[22px] font-semibold leading-tight">
              <AnimatedPrice target={detail.price || 0} />{' '}
              <span className={`text-[12px] ${up ? 'text-[var(--cyan)]' : 'text-[var(--red)]'}`}>
                {up ? '+' : ''}
                {change.toFixed(1).replace('.', ',')}%
              </span>
            </div>
            <div className="text-[11px] text-[var(--muted)]">
              Update {detail.source_date || 'hari ini'}
            </div>
          </div>
          <Sparkline points={sparkPoints} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <div className="rounded-[8px] border border-[var(--line)] bg-[var(--panel-2)] px-2 py-1.5">
          <span className="text-[11px] text-[var(--muted)]">Tren</span>
          <b className={`block font-semibold ${trendColor}`}>{trendLabel}</b>
        </div>
        <div className="rounded-[8px] border border-[var(--line)] bg-[var(--panel-2)] px-2 py-1.5">
          <span className="text-[11px] text-[var(--muted)]">Bandar</span>
          <b className={`block font-semibold ${biasColor}`}>{biasLabel}</b>
        </div>
        <div className="rounded-[8px] border border-[var(--line)] bg-[var(--panel-2)] px-2 py-1.5">
          <span className="text-[11px] text-[var(--muted)]">Asing</span>
          <b className={`block font-semibold ${foreignColor}`}>{foreignLabel}</b>
        </div>
      </div>

      <div className="text-[11px] text-[var(--muted)]">Mau tahu apa?</div>

      <div className="grid grid-cols-2 gap-1.5">
        {QUICK_PROMPTS.map((item, index) => {
          const Icon = item.icon
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onAsk(item.prompt, item.entry)}
              disabled={disabled}
              className="group flex cursor-pointer flex-col items-start gap-0.5 rounded-[8px] border border-[var(--line)] bg-[var(--panel-2)] px-2.5 py-2 text-left transition-all hover:border-[var(--cyan)] focus-visible:border-[var(--cyan)] focus-visible:outline-hidden active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <Icon className="h-4 w-4 text-[var(--cyan)]" />
              <span className="text-[13px] text-[var(--text)]">{item.label}</span>
              <small className="text-[11px] text-[var(--muted)]">{item.hint}</small>
            </button>
          )
        })}
      </div>
    </div>
  )
}

interface StockAIChatDrawerProps {
  detail: StockDetail | null
  analysis: StockAnalysis | null
  aiData: SignalAIResponse | null
  history?: StockHistoryPoint[]
}

export function StockAIChatDrawer({
  detail,
  analysis,
  aiData,
  history = [],
}: StockAIChatDrawerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isSending, setIsSending] = useState(false)
  const [chatError, setChatError] = useState<string | null>(null)
  const [brokerBias, setBrokerBias] = useState<
    'akumulasi' | 'distribusi' | 'netral' | null
  >(null)

  const bottomRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const symbol = (detail?.symbol || '').trim().toUpperCase() || 'SAHAM'

  // Reset conversation, error, and input when ticker changes
  useEffect(() => {
    abortControllerRef.current?.abort()
    setMessages([])
    setInput('')
    setChatError(null)
    setIsSending(false)
  }, [symbol])

  // Abort on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  // Broker flow bias for the summary card
  useEffect(() => {
    let cancelled = false
    setBrokerBias(null)

    if (!detail?.symbol) return

    getStockBrokerSummaryApi(detail.symbol)
      .then((summary) => {
        if (cancelled) return
        const sum = (items: { net_value: number }[]) =>
          items.reduce((total, item) => total + Math.abs(item.net_value || 0), 0)
        const acc = sum(summary.top_accumulation || [])
        const dist = sum(summary.top_distribution || [])
        if (acc === 0 && dist === 0) {
          setBrokerBias('netral')
        } else if (acc > dist * 1.05) {
          setBrokerBias('akumulasi')
        } else if (dist > acc * 1.05) {
          setBrokerBias('distribusi')
        } else {
          setBrokerBias('netral')
        }
      })
      .catch(() => {
        if (!cancelled) setBrokerBias(null)
      })

    return () => {
      cancelled = true
    }
  }, [detail?.symbol])

  // Keyboard shortcut: Ctrl+J or Cmd+J to toggle drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        setIsOpen((prev) => !prev)
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  // Focus input when drawer opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150)
    }
  }, [isOpen])

  // Autoscroll to bottom when messages, loading state, or error changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages, isSending, chatError])

  // Send message handler
  const handleSendMessage = async (customMessage?: string, forceEntry?: boolean) => {
    const currentMessage = (customMessage ?? input).trim()
    if (!currentMessage || isSending) return

    const entryMode = forceEntry ?? isEntryRequest(currentMessage)

    // History: maksimal 8 pesan percakapan SEBELUM pesan yang sedang dikirim
    const historyPayload = messages.slice(-8)

    // Segera tampilkan pesan user di drawer & reset input
    setMessages((prev) => [...prev, { role: 'user', content: currentMessage }])
    setInput('')
    setIsSending(true)
    setChatError(null)

    // Abort previous running request if any
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    const startedAt = performance.now()

    try {
      const data = await postStockChatApi(
        symbol,
        currentMessage,
        historyPayload,
        controller.signal,
        entryMode ? 'entry' : undefined
      )

      const plan = data?.entry_plan ?? null
      const answer = typeof data?.answer === 'string' ? data.answer : ''

      if (!data || (!plan && !answer.trim())) {
        throw new Error('Empty response answer')
      }

      if (controller.signal.aborted) return

      // Indikator tampil minimal sebentar biar tidak sekadar berkedip,
      // tapi tetap menunggu jawaban asli kalau prosesnya lebih lama.
      const minDisplay = 900
      const elapsed = performance.now() - startedAt
      if (elapsed < minDisplay) {
        await new Promise((resolve) => setTimeout(resolve, minDisplay - elapsed))
        if (controller.signal.aborted) return
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: answer,
          entryPlan: plan,
        },
      ])
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return
      }
      console.error('Signal AI Chat request error:', err)
      setChatError('Gagal mendapatkan respons Raytech Signal AI. Silakan coba lagi.')
    } finally {
      setIsSending(false)
    }
  }

  const handleClearChat = () => {
    abortControllerRef.current?.abort()
    setMessages([])
    setChatError(null)
    setIsSending(false)
  }

  const handleSend = () => handleSendMessage()
  const sendDisabled = isSending || !input.trim()

  return (
    <>
      <style>{STYLE}</style>

      {/* Floating trigger button */}
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={() => setIsOpen(true)}
          className="group flex cursor-pointer items-center gap-2.5 rounded-full border border-[var(--line)] bg-[var(--panel)] px-4 py-2.5 text-[var(--text)] shadow-[0_0_20px_rgba(34,211,238,0.18)] backdrop-blur-md transition-all hover:border-[var(--cyan)] hover:bg-[var(--panel-2)] transform hover:scale-[1.02]"
        >
          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-[rgba(34,211,238,0.12)] text-[13px] font-semibold text-[var(--cyan)]">
            R
          </span>
          <span className="text-xs font-semibold tracking-wide">
            Tanya AI tentang <span className="text-[var(--cyan)]">{symbol}</span>
          </span>
          <span className="hidden rounded-[6px] border border-[var(--line)] bg-[var(--panel-2)] px-1.5 py-0.5 text-[10px] text-[var(--muted)] sm:inline-block">
            Ctrl+J
          </span>
        </button>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
        />
      )}

      {/* Drawer panel */}
      <div
        className={`fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-[var(--line)] bg-[var(--panel)] shadow-2xl transition-transform duration-300 ease-out sm:w-[460px] md:w-[500px] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-[var(--line)] px-3.5 py-2.5">
          <div className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-[rgba(34,211,238,0.12)] text-[13px] font-semibold text-[var(--cyan)]">
            R
          </div>
          <div className="text-[14px] font-semibold text-[var(--text)]">Raytech Signal</div>
          <span className="rounded-full bg-[rgba(34,211,238,0.12)] px-2 py-[1px] text-[11px] text-[var(--cyan)]">
            {symbol}
          </span>
          <span className="ml-auto flex items-center gap-1 text-[11px] text-[var(--muted)]">
            <span className="rtx-live h-1.5 w-1.5 rounded-full bg-[var(--cyan)]" />
            Live
          </span>
          {messages.length > 0 && (
            <button
              onClick={handleClearChat}
              title="Bersihkan Percakapan"
              className="-mr-1 ml-1 cursor-pointer rounded-[6px] p-1 text-[var(--muted)] transition-colors hover:bg-[rgba(255,255,255,0.05)] hover:text-[var(--text)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            onClick={() => setIsOpen(false)}
            aria-label="Tutup"
            className="ml-0.5 cursor-pointer rounded-[6px] p-1 text-[var(--muted)] transition-colors hover:bg-[rgba(255,255,255,0.05)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Message stream */}
        <div className="rtx-drawer-body flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3.5">
          {messages.length === 0 && !isSending && detail ? (
            <EmptyState
              detail={detail}
              analysis={analysis}
              brokerBias={brokerBias}
              historyPoints={history.slice(-24).map((point) => point.close)}
              onAsk={(prompt, entry) => handleSendMessage(`${prompt} ${symbol}?`, entry)}
              disabled={isSending}
            />
          ) : null}

          {messages.length === 0 && !isSending && !detail ? (
            <div className="flex flex-col items-center justify-center gap-2 py-6 text-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(34,211,238,0.12)] text-[13px] font-semibold text-[var(--cyan)]">
                R
              </div>
              <p className="text-xs text-[var(--text)]">Apa yang ingin dianalisis dari {symbol}?</p>
            </div>
          ) : null}

          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user'

            if (!isUser && msg.entryPlan) {
              return (
                <div key={idx} className="rtx-in w-full">
                  <EntryPlanCard plan={msg.entryPlan} symbol={symbol} />
                </div>
              )
            }

            return (
              <div
                key={idx}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={
                    isUser
                      ? 'rtx-in-r max-w-[80%] rounded-[12px_12px_3px_12px] border border-[rgba(34,211,238,0.25)] bg-[rgba(34,211,238,0.14)] px-[11px] py-[7px] text-[13px] leading-relaxed text-[var(--text)] break-words whitespace-pre-wrap'
                      : 'rtx-in w-full max-w-[92%] rounded-[10px] border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2.5 text-[13px] text-[var(--text)]'
                  }
                >
                  {isUser ? msg.content : <ChatMarkdown content={msg.content} />}
                </div>
              </div>
            )
          })}

          {isSending && (
            <div className="rtx-in w-full">
              <EntryAnalysisProgress symbol={symbol} />
            </div>
          )}

          {chatError && (
            <div className="flex flex-col items-start">
              <div className="flex items-center gap-2 rounded-[10px] border border-[rgba(239,121,121,0.4)] bg-[rgba(239,121,121,0.1)] px-3 py-2 text-xs text-[var(--red)]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[var(--red)]" />
                <span>{chatError}</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Footer */}
        <div className="px-3 pb-2.5 pt-2">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="rtx-input flex items-center gap-2 rounded-[14px] py-1.5 pl-4 pr-1.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isSending ? 'Menunggu analisis…' : 'Tulis pesanmu…'}
              disabled={isSending}
              className="h-10 flex-1 bg-transparent text-[16px] text-[var(--text)] outline-hidden placeholder-[var(--muted)] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={sendDisabled}
              aria-label="Kirim"
              className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] transition-all active:scale-90 ${
                sendDisabled
                  ? 'cursor-not-allowed bg-[rgba(255,255,255,0.04)] text-[var(--dim)]'
                  : 'bg-[var(--cyan)] text-[var(--bg)] hover:opacity-90'
              }`}
            >
              <ArrowUp className="h-[18px] w-[18px]" />
            </button>
          </form>
          <div className="mt-1.5 text-center text-[11px] text-[var(--dim)]">
            Bukan rekomendasi investasi
          </div>
        </div>
      </div>
    </>
  )
}
