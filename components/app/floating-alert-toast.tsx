'use client'

import { NotificationItem } from '@/lib/signal-api'
import { ArrowRight, X } from 'lucide-react'

interface FloatingAlertToastProps {
  item: NotificationItem | null
  newCount: number
  onClose: () => void
  onViewAnalysis: (symbol: string, notificationId: number) => void
  onOpenNotifications: () => void
}

export function FloatingAlertToast({
  item,
  newCount,
  onClose,
  onViewAnalysis,
  onOpenNotifications,
}: FloatingAlertToastProps) {
  if (!item) return null

  const isMultiple = newCount > 1
  const extraCount = newCount - 1
  const symbol = item.symbol ? item.symbol.toUpperCase() : null

  return (
    <aside
      aria-live="polite"
      role="status"
      className="fixed top-16 right-3 sm:right-6 z-50 w-[calc(100vw-24px)] sm:w-[360px] max-w-[400px] border border-[#222e3b] bg-[#0c1016]/95 backdrop-blur-md shadow-2xl p-3.5 font-mono animate-toast-in border-l-2 border-l-[var(--cyan)]"
    >
      {/* Header bar: Status + Close */}
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] shadow-[0_0_6px_var(--cyan)] animate-pulse shrink-0" />
          <span className="text-[10px] tracking-wider text-[#8fa0af] font-semibold uppercase">
            ALERT TRIGGERED
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[9px] px-1.5 py-0.5 rounded-xs bg-[var(--cyan)]/20 text-[var(--cyan)] font-bold tracking-wider uppercase">
            BARU
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup notifikasi alert"
            className="text-[#687886] hover:text-white p-0.5 transition-colors cursor-pointer"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-2.5 pb-1">
        {symbol && (
          <div className="font-bold text-sm text-[#f0f6fc] tracking-wider">
            {symbol}
          </div>
        )}

        <div className="text-xs text-[#cad5df] font-medium mt-0.5 line-clamp-1">
          {item.title}
        </div>

        <p className="text-[11px] text-[#8696a4] font-sans mt-1.5 leading-relaxed line-clamp-2">
          {item.message}
        </p>
      </div>

      {/* Multiple alerts note */}
      {isMultiple && (
        <div className="pt-2 text-[10px] text-[var(--cyan)] font-mono font-medium">
          +{extraCount} alert lainnya
        </div>
      )}

      {/* CTA Button */}
      <div className="pt-2.5 mt-1 flex justify-end items-center">
        {isMultiple ? (
          <button
            type="button"
            onClick={onOpenNotifications}
            className="flex items-center gap-1 text-[11px] text-[var(--cyan)] hover:text-white font-mono font-medium transition-colors cursor-pointer"
          >
            <span>Lihat Notifikasi</span>
            <ArrowRight size={12} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (item.symbol) {
                onViewAnalysis(item.symbol, item.id)
              } else {
                onOpenNotifications()
              }
            }}
            className="flex items-center gap-1 text-[11px] text-[var(--cyan)] hover:text-white font-mono font-medium transition-colors cursor-pointer"
          >
            <span>Lihat Analisis</span>
            <ArrowRight size={12} />
          </button>
        )}
      </div>
    </aside>
  )
}
