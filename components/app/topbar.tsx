'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, Bell, Menu, Star, LogOut, Settings, ChevronDown, Check, Loader2 } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import {
  NotificationItem,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  formatRelativeTime,
} from '@/lib/signal-api'
import { FloatingAlertToast } from '@/components/app/floating-alert-toast'

interface TopbarProps {
  breadcrumb?: string[]
  onOpenCommandPalette: () => void
  onToggleMobileMenu?: () => void
  marketStatus?: {
    isOpen: boolean
    label: string
  }
}

export function Topbar({
  breadcrumb = ['Signal', 'Ringkasan'],
  onOpenCommandPalette,
  onToggleMobileMenu,
  marketStatus,
}: TopbarProps) {
  const router = useRouter()
  const [bellOpen, setBellOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { user, loading: authLoading, login, logout } = useAuth()

  // Notification states
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState<number>(0)
  const [loadingNotifications, setLoadingNotifications] = useState<boolean>(false)
  const bellRef = useRef<HTMLDivElement | null>(null)

  // Attention layer states & refs for new notification detection
  const seenNotificationIdsRef = useRef<Set<number>>(new Set())
  const initializedRef = useRef<boolean>(false)
  const [alertToast, setAlertToast] = useState<NotificationItem | null>(null)
  const [newAlertCount, setNewAlertCount] = useState<number>(0)
  const [bellPulse, setBellPulse] = useState<boolean>(false)
  const [badgePop, setBadgePop] = useState<boolean>(false)
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const bellTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const badgeTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([])
      setUnreadCount(0)
      seenNotificationIdsRef.current.clear()
      initializedRef.current = false
      setAlertToast(null)
      return
    }
    try {
      const res = await getNotifications({ limit: 30 })
      const fetchedItems = res.items || []
      const fetchedUnread = res.unread_count || 0

      setNotifications(fetchedItems)
      setUnreadCount(fetchedUnread)

      // FIRST FETCH: simpan baseline IDs, JANGAN tampilkan toast
      if (!initializedRef.current) {
        fetchedItems.forEach((item) => seenNotificationIdsRef.current.add(item.id))
        initializedRef.current = true
        return
      }

      // SUBSEQUENT FETCH: bandingkan notification IDs dengan yang sudah dilihat
      const newItems = fetchedItems.filter(
        (item) => !seenNotificationIdsRef.current.has(item.id)
      )

      if (newItems.length > 0) {
        // Update seen IDs
        newItems.forEach((item) => seenNotificationIdsRef.current.add(item.id))

        // Trigger floating alert toast (tampilkan notification terbaru)
        setAlertToast(newItems[0])
        setNewAlertCount(newItems.length)

        // Auto-dismiss 7 detik
        if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current)
        toastTimeoutRef.current = setTimeout(() => {
          setAlertToast(null)
          setNewAlertCount(0)
        }, 7000)

        // Trigger bell pulse/ring animation (~2s)
        setBellPulse(true)
        if (bellTimeoutRef.current) clearTimeout(bellTimeoutRef.current)
        bellTimeoutRef.current = setTimeout(() => {
          setBellPulse(false)
        }, 2000)

        // Trigger badge pop animation (~450ms)
        setBadgePop(true)
        if (badgeTimeoutRef.current) clearTimeout(badgeTimeoutRef.current)
        badgeTimeoutRef.current = setTimeout(() => {
          setBadgePop(false)
        }, 450)
      }
    } catch {
      // Unauthenticated or network error - ignore silently
    }
  }, [user])

  // Polling every 60s & on window focus
  useEffect(() => {
    fetchNotifications()

    const intervalId = setInterval(() => {
      fetchNotifications()
    }, 60000)

    const handleFocus = () => {
      fetchNotifications()
    }
    window.addEventListener('focus', handleFocus)

    return () => {
      clearInterval(intervalId)
      window.removeEventListener('focus', handleFocus)
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current)
      if (bellTimeoutRef.current) clearTimeout(bellTimeoutRef.current)
      if (badgeTimeoutRef.current) clearTimeout(badgeTimeoutRef.current)
    }
  }, [fetchNotifications])

  // Click outside to close notification dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false)
      }
    }
    if (bellOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [bellOpen])

  const handleToggleBell = () => {
    const next = !bellOpen
    setBellOpen(next)
    if (next) {
      fetchNotifications()
    }
  }

  const handleNotificationClick = async (item: NotificationItem) => {
    if (!item.is_read) {
      // Optimistic update
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
      try {
        await markNotificationRead(item.id)
      } catch {
        // ignore
      }
    }
    setBellOpen(false)
    if (item.symbol) {
      router.push(`/analyze/${encodeURIComponent(item.symbol.toUpperCase())}`)
    }
  }

  const handleMarkAllRead = async () => {
    // Optimistic update
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
    setUnreadCount(0)
    try {
      await markAllNotificationsRead()
    } catch {
      // ignore
    }
  }

  const handleToastClose = () => {
    // Hanya tutup toast, JANGAN mark notification sebagai read
    setAlertToast(null)
    setNewAlertCount(0)
  }

  const handleToastViewAnalysis = async (symbol: string, notificationId: number) => {
    // 1. Mark as read jika belum read
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
    )
    setUnreadCount((prev) => Math.max(0, prev - 1))
    try {
      await markNotificationRead(notificationId)
    } catch {
      // ignore
    }

    // 2. Dismiss toast
    setAlertToast(null)
    setNewAlertCount(0)

    // 3. Navigate ke /analyze/{symbol}
    router.push(`/analyze/${encodeURIComponent(symbol.toUpperCase())}`)
  }

  const handleToastOpenNotifications = () => {
    setAlertToast(null)
    setNewAlertCount(0)
    setBellOpen(true)
  }

  const [marketInfo, setMarketInfo] = useState<{
    isOpen: boolean
    label: string
  }>(
    marketStatus || {
      isOpen: false,
      label: 'Market tutup',
    }
  )

  useEffect(() => {
    if (marketStatus) {
      setMarketInfo(marketStatus)
      return
    }

    import('@/lib/signal-api').then(({ getMarketStatus }) => {
      getMarketStatus().then((status) => {
        setMarketInfo({
          isOpen: status.isOpen,
          label: status.label,
        })
      })
    })
  }, [marketStatus])

  return (
    <header className="sticky top-0 z-20 flex h-14 w-full items-center justify-between border-b border-[var(--line)] bg-[#080a0d]/90 px-3 sm:px-4 md:px-6 backdrop-blur-md">
      {/* Left: Mobile hamburger & Breadcrumb */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 mr-2">
        <button
          onClick={onToggleMobileMenu}
          className="text-[#73828d] hover:text-white md:hidden shrink-0 p-1 -ml-1"
          aria-label="Buka menu navigasi"
        >
          <Menu size={18} />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1 sm:gap-1.5 font-mono text-xs text-[#6e7e8c] min-w-0 overflow-hidden">
          {breadcrumb.map((item, index) => {
            const isLast = index === breadcrumb.length - 1
            // Hide earlier ancestor items on very small mobile screens if breadcrumb has > 2 items
            const hideOnMobile = breadcrumb.length > 2 && index < breadcrumb.length - 2

            return (
              <span
                key={item}
                className={`items-center gap-1 sm:gap-1.5 min-w-0 ${
                  hideOnMobile ? 'hidden sm:flex' : 'flex'
                }`}
              >
                {index > 0 && (
                  <span className={`text-[#3c4750] ${hideOnMobile ? 'hidden sm:inline' : 'inline'}`}>
                    /
                  </span>
                )}
                {isLast ? (
                  <strong className="font-normal text-[#eafcff] truncate max-w-[120px] sm:max-w-none">
                    {item}
                  </strong>
                ) : (
                  <Link 
                    href={item.toLowerCase() === 'pasar' ? '/market' : item.toLowerCase() === 'watchlist' ? '/watchlist' : '/app'}
                    className="hover:text-[var(--cyan)] transition-colors whitespace-nowrap"
                  >
                    {item}
                  </Link>
                )}
              </span>
            )
          })}
        </nav>
      </div>

      {/* Center: Global Stock Search */}
      <div className="relative mx-4 hidden max-w-md flex-1 sm:block">
        <div
          onClick={onOpenCommandPalette}
          className="group flex h-8 w-full cursor-pointer items-center justify-between border border-[var(--line)] bg-[#0d1117] px-3 text-xs text-[#6e7e8d] transition-colors hover:border-[#354350]"
        >
          <div className="flex items-center gap-2">
            <Search size={13} className="text-[#596875] group-hover:text-[var(--cyan)]" />
            <span className="font-mono text-xs text-[#687682]">
              Cari saham IDX...
            </span>
          </div>
          <kbd className="border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-[#5e6d7a]">
            Ctrl K
          </kbd>
        </div>
      </div>

      {/* Right: Market status, IDX badge, Notification */}
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4 font-mono text-xs shrink-0">
        {/* Mobile search trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="flex h-8 w-8 items-center justify-center text-[#73828d] hover:text-white sm:hidden shrink-0"
          aria-label="Buka pencarian"
        >
          <Search size={16} />
        </button>

        {/* Market Badge */}
        <div className="hidden items-center gap-1.5 border border-white/5 bg-[#0d1117] px-2 py-1 text-[11px] sm:flex shrink-0">
          <span className="text-[#5b6873]">Pasar:</span>
          <span className="font-semibold text-[#d4dde5]">IDX</span>
        </div>

        {/* Market Status (Hidden on mobile to prevent overflow, shown on sm+) */}
        <div className="hidden sm:flex shrink-0">
          {marketInfo.isOpen ? (
            <div className="flex items-center gap-1.5 border border-emerald-950/40 bg-emerald-950/20 px-2 py-1 text-[11px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="tracking-wide">{marketInfo.label || 'Pasar buka'}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 border border-white/5 bg-[#0d1117] px-2 py-1 text-[11px] text-[#788896]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#526371]" />
              <span className="tracking-wide">{marketInfo.label || 'Market tutup'}</span>
            </div>
          )}
        </div>

        {/* Notification Bell */}
        <div ref={bellRef} className="relative shrink-0">
          <button
            onClick={handleToggleBell}
            className={`relative flex h-8 w-8 items-center justify-center border transition-all cursor-pointer ${
              bellPulse
                ? 'border-[var(--cyan)]/60 bg-[var(--cyan)]/10 text-white shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                : 'border-transparent text-[#73828d] hover:border-[var(--line)] hover:bg-[#0d1117] hover:text-white'
            }`}
            aria-label="Notifikasi"
          >
            <Bell
              size={14}
              className={`${unreadCount > 0 ? 'text-[#f0f6fc]' : ''} ${
                bellPulse ? 'animate-bell-ring text-[var(--cyan)]' : ''
              }`}
            />
            {unreadCount > 0 ? (
              <span
                className={`absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[var(--cyan)] text-[#090d12] font-mono font-bold text-[9px] flex items-center justify-center leading-none shadow-[0_0_8px_rgba(56,189,248,0.4)] ${
                  badgePop ? 'animate-badge-pop' : ''
                }`}
              >
                {unreadCount > 99 ? '99+' : unreadCount > 9 ? '9+' : unreadCount}
              </span>
            ) : null}
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-24px)] border border-[var(--line)] bg-[#0d1117] shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[var(--line)] p-3 bg-[#0f141b]">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#f0f6fc]">
                    Notifikasi
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-[var(--cyan)]/20 text-[var(--cyan)] font-mono text-[9px] rounded-xs font-bold">
                      {unreadCount} baru
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="font-mono text-[10px] text-[var(--cyan)] hover:underline transition-all cursor-pointer"
                  >
                    Tandai semua dibaca
                  </button>
                )}
              </div>

              {/* Notification List Body */}
              <div className="max-h-80 overflow-y-auto divide-y divide-[var(--line)] font-mono">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center space-y-1 px-4">
                    <Bell size={20} className="mx-auto text-[#435260] mb-2" />
                    <p className="text-xs text-[#d3dfea]">Tidak ada notifikasi baru.</p>
                    <p className="text-[10px] text-[#6d7e8e]">
                      Alert yang terpicu akan muncul di sini.
                    </p>
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleNotificationClick(item)}
                      className={`p-3 text-left transition-colors cursor-pointer flex items-start gap-2.5 ${
                        !item.is_read
                          ? 'bg-[var(--cyan)]/[0.07] hover:bg-[var(--cyan)]/[0.12]'
                          : 'hover:bg-white/5 opacity-65'
                      }`}
                    >
                      {!item.is_read ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] mt-1.5 shrink-0 shadow-[0_0_6px_var(--cyan)] animate-pulse" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-transparent mt-1.5 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`font-semibold text-xs truncate ${
                                !item.is_read ? 'text-white' : 'text-[#8997a3]'
                              }`}
                            >
                              {item.title}
                            </span>
                            {!item.is_read && (
                              <span className="text-[8px] px-1 py-0.2 rounded-xs bg-[var(--cyan)]/20 text-[var(--cyan)] font-bold tracking-wider shrink-0 uppercase">
                                BARU
                              </span>
                            )}
                          </div>
                          <span className="text-[9px] text-[#647482] whitespace-nowrap shrink-0">
                            {formatRelativeTime(item.created_at)}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] mt-1 leading-relaxed ${
                            !item.is_read ? 'text-[#b1c0cd]' : 'text-[#6e7e8d]'
                          }`}
                        >
                          {item.message}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Identity or Login CTA */}
        {authLoading ? (
          <div className="h-8 w-16 sm:w-20 animate-pulse bg-white/5 border border-white/5 shrink-0" />
        ) : user ? (
          <div className="relative shrink-0">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-1.5 sm:gap-2 border border-white/10 bg-[#0d1117] px-2 py-1 transition-colors hover:border-[var(--line)] hover:bg-[#131920]"
            >
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.name || 'User'}
                  className="h-5 w-5 rounded-full border border-white/10 object-cover shrink-0"
                />
              ) : (
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--cyan)]/20 text-[var(--cyan)] font-mono text-[10px] font-semibold shrink-0">
                  {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="hidden sm:inline font-mono text-xs text-[#eafcff] font-medium max-w-[120px] truncate">
                {user.name || user.email.split('@')[0]}
              </span>
              <ChevronDown
                size={12}
                className={`text-[#647482] transition-transform ${userMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 border border-[var(--line)] bg-[#0d1117] p-2 shadow-2xl z-50">
                <div className="border-b border-[var(--line)] pb-2 px-2">
                  <div className="font-mono text-xs font-medium text-[#f0f6fc] truncate">
                    {user.name || 'Pengguna'}
                  </div>
                  <div className="font-mono text-[10px] text-[#6b7b89] truncate">
                    {user.email}
                  </div>
                </div>

                <div className="pt-1.5 space-y-0.5">
                  <Link
                    href="/watchlist"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-2 py-1.5 font-mono text-xs text-[#85939f] hover:bg-white/5 hover:text-white transition-colors"
                  >
                    <Star size={13} className="text-[#647482]" />
                    <span>Watchlist</span>
                  </Link>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false)
                    }}
                    className="flex w-full items-center gap-2 px-2 py-1.5 text-left font-mono text-xs text-[#85939f] hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                  >
                    <Settings size={13} className="text-[#647482]" />
                    <span>Pengaturan</span>
                  </button>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false)
                      logout()
                    }}
                    className="flex w-full items-center gap-2 border-t border-[var(--line)] mt-1 pt-1.5 px-2 py-1 text-left font-mono text-xs text-[#ef7979] hover:bg-[#ef7979]/10 transition-colors cursor-pointer"
                  >
                    <LogOut size={13} />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={login}
            className="flex items-center gap-1.5 border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 px-2 sm:px-2.5 py-1 font-mono text-xs text-[var(--cyan)] hover:bg-[var(--cyan)]/20 transition-colors shrink-0"
          >
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span className="hidden sm:inline">Masuk dengan Google</span>
            <span className="sm:hidden">Masuk</span>
          </button>
        )}
      </div>

      {/* Attention Layer: Floating Alert Toast */}
      <FloatingAlertToast
        item={alertToast}
        newCount={newAlertCount}
        onClose={handleToastClose}
        onViewAnalysis={handleToastViewAnalysis}
        onOpenNotifications={handleToastOpenNotifications}
      />
    </header>
  )
}
