'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  TrendingUp,
  Shield,
  Layers,
  ArrowUpDown,
  AlertCircle,
} from 'lucide-react'
import {
  StockDetail,
  StockAnalysis,
  SignalAIResponse,
  StockChatMessage,
  postStockChatApi,
  formatStockPrice,
} from '@/lib/signal-api'

type ChatMessage = StockChatMessage

interface StockAIChatDrawerProps {
  detail: StockDetail | null
  analysis: StockAnalysis | null
  aiData: SignalAIResponse | null
}

export function StockAIChatDrawer({
  detail,
  analysis,
  aiData,
}: StockAIChatDrawerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isSending, setIsSending] = useState(false)
  const [chatError, setChatError] = useState<string | null>(null)

  const bottomRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const symbol = (detail?.symbol || '').trim().toUpperCase()
  const price = detail?.price || 0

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

  // Quick Prompts configuration
  const quickPrompts = useMemo(() => {
    return [
      {
        icon: Layers,
        label: 'Akumulasi Broker',
        prompt:
          'Bagaimana kondisi akumulasi dan distribusi broker pada saham ini berdasarkan data yang tersedia?',
      },
      {
        icon: Shield,
        label: 'Risk / Reward',
        prompt:
          'Bagaimana risk/reward saham ini berdasarkan kondisi teknikal, support, resistance, dan data yang tersedia?',
      },
      {
        icon: ArrowUpDown,
        label: 'Foreign Flow',
        prompt:
          'Bagaimana kondisi foreign flow saham ini berdasarkan data yang tersedia?',
      },
      {
        icon: TrendingUp,
        label: 'Skenario',
        prompt:
          'Jelaskan skenario teknikal yang masuk akal untuk saham ini berdasarkan data yang tersedia, tanpa memberikan rekomendasi beli atau jual.',
      },
    ]
  }, [])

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
  const handleSendMessage = async (customMessage?: string) => {
    const currentMessage = (customMessage ?? input).trim()
    if (!currentMessage || isSending) return

    // History: maksimal 8 pesan percakapan SEBELUM pesan yang sedang dikirim
    const history = messages.slice(-8)

    // Segera tampilkan pesan user di drawer & reset input
    setMessages((prev) => [...prev, { role: 'user', content: currentMessage }])
    setInput('')
    setIsSending(true)
    setChatError(null)

    // Abort previous running request if any
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const data = await postStockChatApi(
        symbol,
        currentMessage,
        history,
        controller.signal
      )

      if (data && typeof data.answer === 'string' && data.answer.trim()) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: data.answer,
          },
        ])
      } else {
        throw new Error('Empty response answer')
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return
      }
      console.error('Signal AI Chat request error:', err)
      setChatError('Gagal mendapatkan respons Signal AI. Silakan coba lagi.')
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

  // Safe lightweight markdown parser for paragraphs, headings, bold, italic, and lists
  const renderMessageContent = (content: string) => {
    const paragraphs = content.split('\n\n')

    return paragraphs.map((p, pIdx) => {
      // Heading 3
      if (p.startsWith('### ')) {
        return (
          <h4
            key={pIdx}
            className="font-mono text-sm font-semibold text-[var(--cyan)] mt-2 mb-1"
          >
            {p.replace('### ', '')}
          </h4>
        )
      }

      // Unordered list
      if (p.includes('\n- ') || p.startsWith('- ')) {
        const lines = p.split('\n')
        return (
          <ul key={pIdx} className="space-y-1 my-1.5 list-none pl-1">
            {lines.map((line, lIdx) => {
              const clean = line.replace(/^- /, '')
              return (
                <li
                  key={lIdx}
                  className="text-xs text-[#cbd7e2] leading-relaxed flex items-start gap-1.5"
                >
                  <span className="text-[var(--cyan)] select-none">•</span>
                  <span>{renderFormattedInline(clean)}</span>
                </li>
              )
            })}
          </ul>
        )
      }

      // Ordered list
      if (/^\d+\.\s/.test(p)) {
        const lines = p.split('\n')
        return (
          <ol
            key={pIdx}
            className="space-y-1.5 my-1.5 pl-4 list-decimal text-xs text-[#cbd7e2]"
          >
            {lines.map((line, lIdx) => {
              const clean = line.replace(/^\d+\.\s/, '')
              return <li key={lIdx}>{renderFormattedInline(clean)}</li>
            })}
          </ol>
        )
      }

      // Regular paragraph
      return (
        <p key={pIdx} className="text-xs text-[#cbd7e2] leading-relaxed my-1">
          {renderFormattedInline(p)}
        </p>
      )
    })
  }

  // Helper for inline **bold** and *italic*
  const renderFormattedInline = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g)
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-[#f0f6fc]">
            {part.slice(2, -2)}
          </strong>
        )
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <em key={idx} className="text-[#8c9ca9] italic">
            {part.slice(1, -1)}
          </em>
        )
      }
      return part
    })
  }

  return (
    <>
      {/* 1. Floating Action Trigger Button at Bottom Right */}
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-2.5 bg-[#0d1218]/95 hover:bg-[#131a22] text-[#f0f6fc] border border-[var(--cyan)]/40 hover:border-[var(--cyan)] rounded-full shadow-[0_0_20px_rgba(56,189,248,0.18)] transition-all transform hover:scale-[1.02] cursor-pointer backdrop-blur-md"
        >
          <div className="relative">
            <Sparkles className="w-4 h-4 text-[var(--cyan)] animate-pulse" />
            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
          </div>
          <span className="font-mono text-xs font-semibold tracking-wide">
            Tanya AI tentang{' '}
            <span className="text-[var(--cyan)]">{symbol || 'Saham'}</span>
          </span>
          <span className="hidden sm:inline-block font-mono text-[10px] px-1.5 py-0.5 bg-[#1b2533] text-[#8fa2b5] border border-[var(--line)] rounded">
            Ctrl+J
          </span>
        </button>
      </div>

      {/* 2. Slide-over Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity animate-in fade-in duration-200"
        />
      )}

      {/* 3. Slide-over Drawer Panel */}
      <div
        className={`fixed inset-y-0 right-0 w-full sm:w-[460px] md:w-[500px] bg-[#0c1015] border-l border-[var(--line)] shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--line)] bg-[#0f141b]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-sm bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[var(--cyan)]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-mono text-sm font-bold text-[#f0f6fc]">
                  Signal AI Assistant
                </h3>
                <span className="border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-[var(--cyan)] rounded-xs">
                  GROUNDED
                </span>
              </div>
              <p className="font-mono text-[11px] text-[#6d7c8a]">
                Konteks aktif:{' '}
                <span className="text-[#dbe5ee] font-semibold">
                  {symbol || '—'}
                </span>{' '}
                {price > 0 && `(Rp${formatStockPrice(price)})`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                onClick={handleClearChat}
                title="Bersihkan Percakapan"
                className="p-1.5 text-[#6d7c8a] hover:text-[#dbe5ee] hover:bg-[#1a232e] rounded transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-[#6d7c8a] hover:text-[#f0f6fc] hover:bg-[#1a232e] rounded transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Suggested Prompts Bar */}
        <div className="px-4 py-2.5 bg-[#0e1319] border-b border-[var(--line)] overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 min-w-max">
            <span className="font-mono text-[10px] text-[#647482] uppercase flex items-center gap-1">
              Saran:
            </span>
            {quickPrompts.map((p, idx) => {
              const Icon = p.icon
              return (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(p.prompt)}
                  disabled={isSending}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-[#131a22] hover:bg-[#19232e] text-[#a0adb8] hover:text-[#f0f6fc] border border-[var(--line)] hover:border-[var(--cyan)]/50 rounded-full font-mono text-[11px] transition-all cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Icon className="w-3 h-3 text-[var(--cyan)]" />
                  <span>{p.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Message Stream Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono">
          {/* Visual Greeting Card (Not sent to history API) */}
          {messages.length === 0 && (
            <div className="bg-[#12171e] border border-[var(--line)] rounded-md p-4 text-[#dbe5ee] space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--cyan)]">
                <Sparkles className="w-4 h-4" />
                <span>Signal AI Assistant</span>
              </div>
              <p className="text-xs text-[#cbd7e2] leading-relaxed">
                Halo! Saya <strong>Signal AI</strong> untuk saham{' '}
                <strong className="text-[var(--cyan)]">{symbol}</strong>.
              </p>
              <p className="text-xs text-[#8c9ca9] leading-relaxed">
                Ada yang ingin ditanyakan mengenai kondisi teknikal, bandarmologi,
                atau arus transaksi {symbol}? Silakan pilih saran pertanyaan di atas
                atau ketik langsung pertanyaan Anda.
              </p>
            </div>
          )}

          {/* User & Assistant Messages */}
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user'

            return (
              <div
                key={idx}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-md px-3.5 py-2.5 ${
                    isUser
                      ? 'bg-[var(--cyan)]/15 border border-[var(--cyan)]/40 text-[#f0f6fc]'
                      : 'bg-[#12171e] border border-[var(--line)] text-[#dbe5ee]'
                  }`}
                >
                  {!isUser && (
                    <div className="flex items-center gap-1.5 mb-1 text-[10px] text-[var(--cyan)] font-semibold uppercase tracking-wider">
                      <Sparkles className="w-3 h-3" />
                      Signal AI
                    </div>
                  )}
                  <div className="space-y-1">{renderMessageContent(msg.content)}</div>
                </div>
              </div>
            )
          })}

          {/* Loading Indicator */}
          {isSending && (
            <div className="flex flex-col items-start">
              <div className="bg-[#12171e] border border-[var(--line)] rounded-md px-3.5 py-2.5 text-xs text-[#8c9ca9] flex items-center gap-2">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-[var(--cyan)] rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-[var(--cyan)] rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-[var(--cyan)] rounded-full animate-bounce" />
                </div>
                <span>Signal AI sedang menganalisis...</span>
              </div>
            </div>
          )}

          {/* Error Message Bubble */}
          {chatError && (
            <div className="flex flex-col items-start">
              <div className="bg-rose-950/40 border border-rose-800/50 rounded-md px-3.5 py-2 text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>{chatError}</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Bar & Disclaimer Footer */}
        <div className="p-3 bg-[#0f141b] border-t border-[var(--line)]">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage()
            }}
            className="flex items-center gap-2 bg-[#090d12] border border-[var(--line)] focus-within:border-[var(--cyan)]/70 rounded-md px-3 py-1.5 transition-colors"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Tanyakan teknikal, broker, risiko ${symbol}...`}
              disabled={isSending}
              className="flex-1 bg-transparent text-xs text-[#f0f6fc] placeholder-[#556470] font-mono outline-hidden disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="p-1.5 bg-[var(--cyan)] text-[#090d12] hover:bg-[#38bdf8] disabled:opacity-30 disabled:pointer-events-none rounded transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          <p className="mt-2 text-[10px] text-center text-[#4a5866] font-mono">
            Analisis berbasis data pasar IDX. Bukan saran investasi.
          </p>
        </div>
      </div>
    </>
  )
}
