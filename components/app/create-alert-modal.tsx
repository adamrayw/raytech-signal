'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  X,
  Bell,
  Check,
  Trash2,
  TrendingUp,
  TrendingDown,
  Activity,
  Layers,
  Shield,
  Loader2,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react'
import {
  AlertType,
  AlertItem,
  getAlerts,
  createAlert,
  updateAlert,
  deleteAlert,
  formatStockPrice,
} from '@/lib/signal-api'
import { useAuth } from '@/lib/auth-context'

interface CreateAlertModalProps {
  isOpen: boolean
  onClose: () => void
  symbol: string
  currentPrice?: number
  support?: number
  resistance?: number
  onAlertChange?: () => void
}

interface AlertTypeOption {
  type: AlertType
  label: string
  description: string
  icon: typeof TrendingUp
  category: 'price' | 'rsi' | 'structure'
}

const ALERT_OPTIONS: AlertTypeOption[] = [
  {
    type: 'price_above',
    label: 'Harga di atas',
    description: 'Saat harga menembus ke atas target',
    icon: TrendingUp,
    category: 'price',
  },
  {
    type: 'price_below',
    label: 'Harga di bawah',
    description: 'Saat harga turun menembus ke bawah target',
    icon: TrendingDown,
    category: 'price',
  },
  {
    type: 'rsi_above',
    label: 'RSI di atas',
    description: 'Momentum overbought (jenuh beli)',
    icon: Activity,
    category: 'rsi',
  },
  {
    type: 'rsi_below',
    label: 'RSI di bawah',
    description: 'Momentum oversold (jenuh jual)',
    icon: Activity,
    category: 'rsi',
  },
  {
    type: 'break_resistance',
    label: 'Break Resistance',
    description: 'Penembusan level batas atas teknikal',
    icon: Layers,
    category: 'structure',
  },
  {
    type: 'break_support',
    label: 'Break Support',
    description: 'Penembusan level batas bawah pertahanan',
    icon: Shield,
    category: 'structure',
  },
]

export function CreateAlertModal({
  isOpen,
  onClose,
  symbol,
  currentPrice,
  support,
  resistance,
  onAlertChange,
}: CreateAlertModalProps) {
  const { user, login } = useAuth()
  const normalizedSymbol = symbol.trim().toUpperCase()

  const [activeTab, setActiveTab] = useState<'create' | 'list'>('create')
  const [selectedType, setSelectedType] = useState<AlertType>('price_above')
  const [targetValueInput, setTargetValueInput] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successToast, setSuccessToast] = useState<string | null>(null)

  // Active alerts for this ticker
  const [tickerAlerts, setTickerAlerts] = useState<AlertItem[]>([])
  const [loadingAlerts, setLoadingAlerts] = useState(false)
  const [togglingId, setTogglingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)

  // Fetch alerts for this ticker
  const fetchTickerAlerts = useCallback(async () => {
    if (!user) return
    setLoadingAlerts(true)
    try {
      const res = await getAlerts()
      const filtered = res.items.filter(
        (a) => a.symbol.trim().toUpperCase() === normalizedSymbol
      )
      setTickerAlerts(filtered)
    } catch {
      // ignore
    } finally {
      setLoadingAlerts(false)
    }
  }, [user, normalizedSymbol])

  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null)
      setSuccessToast(null)
      fetchTickerAlerts()
    }
  }, [isOpen, fetchTickerAlerts])

  // Set default target value based on selected type
  useEffect(() => {
    if (selectedType === 'price_above' || selectedType === 'price_below') {
      if (currentPrice && !targetValueInput) {
        setTargetValueInput(String(currentPrice))
      }
    } else if (selectedType === 'rsi_above') {
      setTargetValueInput('70')
    } else if (selectedType === 'rsi_below') {
      setTargetValueInput('30')
    } else if (selectedType === 'break_support') {
      if (support) {
        setTargetValueInput(String(support))
      }
    } else if (selectedType === 'break_resistance') {
      if (resistance) {
        setTargetValueInput(String(resistance))
      }
    }
  }, [selectedType, currentPrice, support, resistance])

  // Target value number for support/resistance
  const structureLevel = useMemo(() => {
    if (selectedType === 'break_support') return support
    if (selectedType === 'break_resistance') return resistance
    return undefined
  }, [selectedType, support, resistance])

  // Handle Create Submit
  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      login()
      return
    }

    setErrorMessage(null)

    let finalTargetValue: number
    if (selectedType === 'break_support') {
      if (!support || support <= 0) {
        setErrorMessage('Level support belum tersedia untuk saham ini.')
        return
      }
      finalTargetValue = support
    } else if (selectedType === 'break_resistance') {
      if (!resistance || resistance <= 0) {
        setErrorMessage('Level resistance belum tersedia untuk saham ini.')
        return
      }
      finalTargetValue = resistance
    } else if (selectedType === 'rsi_above' || selectedType === 'rsi_below') {
      const parsedRsi = parseFloat(targetValueInput)
      if (isNaN(parsedRsi) || parsedRsi < 0 || parsedRsi > 100) {
        setErrorMessage('Target RSI harus berada di rentang 0 sampai 100.')
        return
      }
      finalTargetValue = parsedRsi
    } else {
      const cleanNum = targetValueInput.replace(/[^0-9.]/g, '')
      const parsedPrice = parseFloat(cleanNum)
      if (isNaN(parsedPrice) || parsedPrice <= 0) {
        setErrorMessage('Target harga harus berupa angka lebih besar dari 0.')
        return
      }
      finalTargetValue = parsedPrice
    }

    // Duplicate protection in frontend
    const isDuplicate = tickerAlerts.some(
      (a) =>
        a.alert_type === selectedType &&
        Math.abs(a.target_value - finalTargetValue) < 0.0001
    )

    if (isDuplicate) {
      setErrorMessage('Alert dengan kondisi yang sama sudah tersedia.')
      return
    }

    setIsSubmitting(true)
    try {
      await createAlert({
        symbol: normalizedSymbol,
        alert_type: selectedType,
        target_value: finalTargetValue,
      })

      setSuccessToast(`Alert ${normalizedSymbol} berhasil dibuat.`)
      await fetchTickerAlerts()
      onAlertChange?.()

      setTimeout(() => {
        onClose()
      }, 900)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      setErrorMessage(msg || 'Gagal membuat alert. Silakan coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle Toggle Active
  const handleToggle = async (alertItem: AlertItem) => {
    setTogglingId(alertItem.id)
    try {
      await updateAlert(alertItem.id, { is_active: !alertItem.is_active })
      setTickerAlerts((prev) =>
        prev.map((a) =>
          a.id === alertItem.id ? { ...a, is_active: !a.is_active } : a
        )
      )
      onAlertChange?.()
    } catch {
      setErrorMessage('Gagal mengubah status alert.')
    } finally {
      setTogglingId(null)
    }
  }

  // Handle Delete
  const handleDelete = async (id: number) => {
    setDeletingId(id)
    try {
      await deleteAlert(id)
      setTickerAlerts((prev) => prev.filter((a) => a.id !== id))
      setConfirmDeleteId(null)
      onAlertChange?.()
    } catch {
      setErrorMessage('Gagal menghapus alert.')
    } finally {
      setDeletingId(null)
    }
  }

  const formatConditionLabel = (type: AlertType, val: number) => {
    switch (type) {
      case 'price_above':
        return `Harga di atas Rp${formatStockPrice(val)}`
      case 'price_below':
        return `Harga di bawah Rp${formatStockPrice(val)}`
      case 'rsi_above':
        return `RSI di atas ${val}`
      case 'rsi_below':
        return `RSI di bawah ${val}`
      case 'break_support':
        return `Break Support Rp${formatStockPrice(val)}`
      case 'break_resistance':
        return `Break Resistance Rp${formatStockPrice(val)}`
      default:
        return `${type} ${val}`
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-md bg-[#0c1015] border border-[var(--line)] shadow-2xl flex flex-col max-h-[90vh] font-mono text-xs text-[#e7edf2]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--line)] bg-[#0f141b] px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-sm bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 flex items-center justify-center text-[var(--cyan)]">
              <Bell size={14} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-[#f0f6fc]">
                  Buat Alert {normalizedSymbol}
                </h3>
              </div>
              <p className="text-[10px] text-[#788896]">
                Raytech akan memberi notifikasi saat kondisi terpenuhi.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#788896] hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-[var(--line)] bg-[#080b0f] text-[11px]">
          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`flex-1 py-2 text-center transition-colors border-b-2 cursor-pointer ${
              activeTab === 'create'
                ? 'border-[var(--cyan)] text-[#f0f6fc] font-medium bg-[#0e1319]'
                : 'border-transparent text-[#71818f] hover:text-[#d3dfea]'
            }`}
          >
            Form Alert
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`flex-1 py-2 text-center transition-colors border-b-2 cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'list'
                ? 'border-[var(--cyan)] text-[#f0f6fc] font-medium bg-[#0e1319]'
                : 'border-transparent text-[#71818f] hover:text-[#d3dfea]'
            }`}
          >
            <span>Alert Aktif</span>
            {tickerAlerts.length > 0 && (
              <span className="px-1.5 py-0.2 bg-[var(--cyan)]/20 text-[var(--cyan)] text-[9px] rounded-full">
                {tickerAlerts.length}
              </span>
            )}
          </button>
        </div>

        {/* Body Container */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4">
          {/* Toast / Error Banner */}
          {successToast && (
            <div className="flex items-center gap-2 p-2.5 bg-emerald-950/40 border border-emerald-700/50 text-emerald-300 text-xs rounded-xs">
              <Check size={14} className="text-emerald-400 shrink-0" />
              <span>{successToast}</span>
            </div>
          )}

          {errorMessage && (
            <div className="flex items-center gap-2 p-2.5 bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs rounded-xs">
              <AlertCircle size={14} className="text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* TAB 1: CREATE ALERT */}
          {activeTab === 'create' && (
            <form onSubmit={handleCreateAlert} className="space-y-4">
              {/* Not Logged In Warning */}
              {!user && (
                <div className="p-3 bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-xs text-[#dbe5ee] space-y-2">
                  <p>Anda belum masuk. Silakan login untuk menyimpan alert.</p>
                  <button
                    type="button"
                    onClick={login}
                    className="px-3 py-1 bg-[var(--cyan)] text-[#090d12] font-semibold hover:bg-[#38bdf8] transition-colors rounded-xs cursor-pointer"
                  >
                    Masuk dengan Google
                  </button>
                </div>
              )}

              {/* Alert Conditions Selection */}
              <div>
                <label className="block text-[11px] text-[#7e8f9f] uppercase mb-2">
                  Pilih Kondisi Alert
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ALERT_OPTIONS.map((opt) => {
                    const Icon = opt.icon
                    const isSelected = selectedType === opt.type
                    const isStructure = opt.category === 'structure'
                    const isUnavailable =
                      (opt.type === 'break_support' && (!support || support <= 0)) ||
                      (opt.type === 'break_resistance' && (!resistance || resistance <= 0))

                    return (
                      <button
                        key={opt.type}
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => setSelectedType(opt.type)}
                        className={`flex flex-col items-start p-2.5 text-left border rounded-xs transition-all cursor-pointer ${
                          isUnavailable
                            ? 'opacity-40 border-white/5 bg-[#0a0d12] cursor-not-allowed'
                            : isSelected
                            ? 'border-[var(--cyan)] bg-[var(--cyan)]/10 text-[#f0f6fc]'
                            : 'border-[var(--line)] bg-[#10151c] text-[#8fa0b0] hover:border-[#384857] hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <Icon
                            size={13}
                            className={isSelected ? 'text-[var(--cyan)]' : 'text-[#647482]'}
                          />
                          <span className="font-semibold text-xs">{opt.label}</span>
                        </div>
                        <span className="text-[10px] text-[#6d7e8e] leading-tight">
                          {isUnavailable
                            ? 'Level teknikal belum tersedia.'
                            : isStructure
                            ? opt.type === 'break_support'
                              ? `Support: Rp${formatStockPrice(support)}`
                              : `Resistance: Rp${formatStockPrice(resistance)}`
                            : opt.description}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Input Value Section */}
              {selectedType === 'price_above' || selectedType === 'price_below' ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] text-[#7e8f9f] uppercase">
                      Target Harga
                    </label>
                    {currentPrice && currentPrice > 0 && (
                      <span className="text-[10px] text-[#6d7e8e]">
                        Saat ini: Rp{formatStockPrice(currentPrice)}
                      </span>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-[#647482] text-xs">Rp</span>
                    <input
                      type="number"
                      required
                      min={1}
                      step={1}
                      value={targetValueInput}
                      onChange={(e) => setTargetValueInput(e.target.value)}
                      placeholder="6000"
                      className="w-full bg-[#080b0f] border border-[var(--line)] focus:border-[var(--cyan)] pl-9 pr-3 py-2 text-xs text-[#f0f6fc] placeholder-[#556470] outline-hidden font-mono"
                    />
                  </div>
                </div>
              ) : selectedType === 'rsi_above' || selectedType === 'rsi_below' ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] text-[#7e8f9f] uppercase">
                      Target RSI (0 - 100)
                    </label>
                    <div className="flex items-center gap-1">
                      {[30, 50, 70].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setTargetValueInput(String(v))}
                          className="px-2 py-0.5 border border-[var(--line)] bg-[#10151c] text-[10px] text-[#8fa0b0] hover:text-[var(--cyan)] hover:border-[var(--cyan)] rounded-xs transition-colors cursor-pointer"
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100}
                    step={1}
                    value={targetValueInput}
                    onChange={(e) => setTargetValueInput(e.target.value)}
                    placeholder="30"
                    className="w-full bg-[#080b0f] border border-[var(--line)] focus:border-[var(--cyan)] px-3 py-2 text-xs text-[#f0f6fc] placeholder-[#556470] outline-hidden font-mono"
                  />
                </div>
              ) : (
                /* Structure (Support / Resistance Snapshot) */
                <div className="p-3 bg-[#080b0f] border border-[var(--line)] space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#7e8f9f]">Level yang Dipantau:</span>
                    <span className="font-semibold text-[#f0f6fc]">
                      Rp{formatStockPrice(structureLevel)}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#6d7e8e]">
                    Target ini terkunci pada level teknikal saat ini (snapshot) sebagai
                    acuan sinyal break.
                  </p>
                </div>
              )}

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-[var(--cyan)] hover:bg-[#38bdf8] text-[#090d12] font-semibold text-xs tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Membuat Alert...</span>
                    </>
                  ) : (
                    <>
                      <Bell size={13} />
                      <span>Buat Alert</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: ACTIVE ALERTS LIST */}
          {activeTab === 'list' && (
            <div className="space-y-3">
              {loadingAlerts ? (
                <div className="py-8 text-center text-[#6d7e8e]">
                  <Loader2 size={16} className="animate-spin mx-auto mb-2 text-[var(--cyan)]" />
                  <span>Memuat alert {normalizedSymbol}...</span>
                </div>
              ) : tickerAlerts.length === 0 ? (
                <div className="py-8 text-center text-[#6d7e8e] space-y-1">
                  <Bell size={24} className="mx-auto text-[#435260] mb-2" />
                  <p className="text-xs text-[#d3dfea]">Belum ada alert untuk {normalizedSymbol}.</p>
                  <p className="text-[11px] text-[#6d7e8e]">
                    Gunakan tab Form Alert di atas untuk menambahkan pantauan baru.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {tickerAlerts.map((item) => {
                    const isToggling = togglingId === item.id
                    const isDeleting = deletingId === item.id
                    const isConfirming = confirmDeleteId === item.id

                    return (
                      <div
                        key={item.id}
                        className={`p-3 border rounded-xs transition-colors flex items-center justify-between gap-3 ${
                          item.is_active
                            ? 'bg-[#10161f] border-[var(--line)]'
                            : 'bg-[#090c10] border-white/5 opacity-60'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-xs text-[#f0f6fc] truncate">
                            {formatConditionLabel(item.alert_type, item.target_value)}
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-[10px]">
                            <span
                              className={`px-1.5 py-0.5 rounded-xs font-semibold ${
                                item.is_active
                                  ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40'
                                  : 'bg-white/5 text-[#6c7d8c]'
                              }`}
                            >
                              {item.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                            {item.last_triggered_at && (
                              <span className="text-[#647482]">
                                Terpicu:{' '}
                                {new Date(item.last_triggered_at).toLocaleDateString(
                                  'id-ID'
                                )}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 shrink-0">
                          {/* Toggle Active / Inactive */}
                          <button
                            type="button"
                            disabled={isToggling}
                            onClick={() => handleToggle(item)}
                            title={item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                            className="text-[#8494a2] hover:text-[var(--cyan)] transition-colors cursor-pointer"
                          >
                            {isToggling ? (
                              <Loader2 size={16} className="animate-spin text-[var(--cyan)]" />
                            ) : item.is_active ? (
                              <ToggleRight size={20} className="text-[var(--cyan)]" />
                            ) : (
                              <ToggleLeft size={20} className="text-[#556470]" />
                            )}
                          </button>

                          {/* Delete Action with Inline Confirmation */}
                          {isConfirming ? (
                            <div className="flex items-center gap-1 bg-[#1a1315] border border-rose-900/60 p-1 rounded-xs">
                              <span className="text-[10px] text-rose-300 mr-1">Hapus?</span>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => handleDelete(item.id)}
                                className="px-1.5 py-0.5 bg-rose-600 hover:bg-rose-500 text-white text-[10px] rounded-xs cursor-pointer"
                              >
                                {isDeleting ? '...' : 'Ya'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1.5 py-0.5 bg-white/10 hover:bg-white/20 text-[#c8d4df] text-[10px] rounded-xs cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              title="Hapus Alert"
                              className="p-1 text-[#647482] hover:text-rose-400 transition-colors cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
