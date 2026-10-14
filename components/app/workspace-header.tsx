'use client'

import { useAuth } from '@/lib/auth-context'

export function WorkspaceHeader() {
  const { user } = useAuth()

  // Calculate natural Indonesian greeting based on local time
  const getGreeting = () => {
    try {
      const jakartaHour = new Date(
        new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })
      ).getHours()

      if (jakartaHour >= 4 && jakartaHour < 11) return 'pagi'
      if (jakartaHour >= 11 && jakartaHour < 15) return 'siang'
      if (jakartaHour >= 15 && jakartaHour < 18) return 'sore'
      return 'malam'
    } catch {
      return 'datang'
    }
  }

  const greeting = getGreeting()
  const title = user
    ? `Selamat ${greeting}, ${user.name ? user.name.split(' ')[0] : 'Rekan'}.`
    : 'Selamat datang di Raytech Signal.'

  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-[var(--line)] pb-4">
      <div>
        <div className="font-mono text-[10px] tracking-wider text-[#637381]">
          SESI // {user ? `USR-${user.id}` : 'PUBLIC-EDGE'}
        </div>
        <h1 className="mt-1 font-mono text-xl sm:text-2xl font-light tracking-tight text-[#f0f6fc]">
          {title}
        </h1>
        <p className="mt-1 font-mono text-xs text-[#71808e]">
          Ringkasan pasar · IDX · Raytech Signal API Production
        </p>
      </div>

      <div className="flex items-center gap-2 font-mono text-xs">
        <span className="border border-white/10 bg-[#0d1117] px-2.5 py-1 text-[11px] text-[#8696a4]">
          Feed: IDX Edge via Raytech
        </span>
        <span className="border border-[var(--cyan)]/25 bg-[var(--cyan)]/5 px-2.5 py-1 text-[11px] text-[var(--cyan)]">
          API Online
        </span>
      </div>
    </div>
  )
}
