'use client'

import { useEffect, useState } from 'react'
import type { EntryPlan } from '@/lib/signal-api'

const STYLE = `
@keyframes rtx-r{to{transform:rotate(360deg)}}
.rtx-spin{width:13px;height:13px;border:1.5px solid rgba(216,230,238,.25);border-top-color:var(--cyan);border-radius:50%;animation:rtx-r .7s linear infinite;flex-shrink:0}
.rtx-fi{opacity:0;transform:translateY(8px);transition:opacity .45s ease,transform .45s ease}
.rtx-fi.rtx-v{opacity:1;transform:none}
`

function formatNum(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value)
}

function useCountUp(target: number | null, start: boolean, duration = 800) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!start || target === null || target === undefined) return

    let frame = 0
    const startTime = performance.now()

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(target * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [start, target, duration])

  return value
}

function AnimatedNumber({ target, start }: { target: number | null; start: boolean }) {
  const value = useCountUp(target, start)
  if (target === null || target === undefined) return <>—</>
  return <>{formatNum(value)}</>
}

export function EntryAnalysisProgress({ symbol }: { symbol: string }) {
  return (
    <div className="flex w-full items-center gap-2.5 rounded-[10px] border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2.5">
      <style>{STYLE}</style>
      <span className="rtx-spin" />
      <span className="text-[12px] text-[var(--muted)]">
        Menganalisis <span className="font-medium text-[var(--text)]">{symbol}</span>…
      </span>
    </div>
  )
}

export function EntryPlanCard({ plan, symbol }: { plan: EntryPlan; symbol: string }) {
  return <EntryPlanInner plan={plan} symbol={symbol} />
}

function EntryPlanInner({ plan, symbol }: { plan: EntryPlan; symbol: string }) {
  const [showHeader, setShowHeader] = useState(false)
  const [showGrid, setShowGrid] = useState(false)
  const [showRr, setShowRr] = useState(false)
  const [showTable, setShowTable] = useState(false)
  const [barOn, setBarOn] = useState(false)

  const entries = plan.entries ?? []
  const targets = plan.targets ?? []

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setShowHeader(true), 40),
      window.setTimeout(() => setShowGrid(true), 220),
      window.setTimeout(() => setShowRr(true), 520),
      window.setTimeout(() => setBarOn(true), 640),
      window.setTimeout(() => setShowTable(true), 860),
    ]

    return () => timers.forEach((timer) => clearTimeout(timer))
  }, [])

  const risk = (plan.risk_level || '').toLowerCase()
  const riskStyle = risk.includes('tinggi')
    ? 'bg-[rgba(239,121,121,0.12)] text-[var(--red)]'
    : risk.includes('rendah')
      ? 'bg-[rgba(34,211,238,0.12)] text-[var(--cyan)]'
      : 'bg-[rgba(59,130,246,0.12)] text-[var(--blue)]'

  const mid =
    plan.buy_low != null && plan.buy_high != null
      ? (plan.buy_low + plan.buy_high) / 2
      : (plan.buy_low ?? plan.buy_high ?? null)
  const takeProfit = targets[0] ?? null
  const stopLoss = plan.stop_loss ?? null

  let rugiPct: number | null = null
  let untungPct: number | null = null

  if (mid != null && stopLoss != null && mid > stopLoss) {
    rugiPct = ((mid - stopLoss) / mid) * 100
  }
  if (mid != null && takeProfit != null && takeProfit > mid) {
    untungPct = ((takeProfit - mid) / mid) * 100
  }

  const ratio =
    rugiPct != null && untungPct != null && rugiPct > 0 ? untungPct / rugiPct : null
  const total = (rugiPct ?? 0) + (untungPct ?? 0)
  const rugiWidth = total > 0 ? ((rugiPct ?? 0) / total) * 100 : 50
  const untungWidth = 100 - rugiWidth

  const fmtPct = (value: number) => `${value.toFixed(1).replace('.', ',')}%`
  const reveal = (show: boolean) => `rtx-fi${show ? ' rtx-v' : ''}`

  return (
    <div className="w-full">
      <style>{STYLE}</style>

      <div className="w-full rounded-[10px] border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2.5 text-[13px] text-[var(--text)]">
        <div className={`${reveal(showHeader)} flex items-center justify-between gap-2`}>
          <div className="text-[15px] font-semibold">
            {plan.action_label || plan.action_tag || 'Rencana Entry'}
          </div>
          {plan.risk_level ? (
            <span className={`shrink-0 rounded-full px-2 py-[2px] text-[11px] ${riskStyle}`}>
              {plan.risk_level}
            </span>
          ) : null}
        </div>

        <div className={`${reveal(showGrid)} mt-2 grid grid-cols-3 gap-1.5`}>
          <div className="rounded-[6px] bg-[rgba(255,255,255,0.04)] px-2 py-1.5">
            <span className="text-[11px] text-[var(--muted)]">Beli</span>
            <b className="block text-[15px] font-semibold">
              <AnimatedNumber target={plan.buy_low ?? null} start={showGrid} />–
              <AnimatedNumber target={plan.buy_high ?? null} start={showGrid} />
            </b>
          </div>
          <div className="rounded-[6px] bg-[rgba(255,255,255,0.04)] px-2 py-1.5">
            <span className="text-[11px] text-[var(--muted)]">Target</span>
            <b className="block text-[15px] font-semibold text-[var(--cyan)]">
              {targets.length > 0
                ? targets.map((target, index) => (
                    <span key={index}>
                      {index > 0 ? ' / ' : ''}
                      <AnimatedNumber target={target} start={showGrid} />
                    </span>
                  ))
                : '—'}
            </b>
          </div>
          <div className="rounded-[6px] bg-[rgba(255,255,255,0.04)] px-2 py-1.5">
            <span className="text-[11px] text-[var(--muted)]">Batas rugi</span>
            <b className="block text-[15px] font-semibold text-[var(--red)]">
              <AnimatedNumber target={plan.stop_loss ?? null} start={showGrid} />
            </b>
          </div>
        </div>

        {rugiPct != null && untungPct != null ? (
          <div className={`${reveal(showRr)} mt-2`}>
            <div className="flex justify-between text-[11px] text-[var(--muted)]">
              <span>Rugi −{fmtPct(rugiPct)}</span>
              <span>Untung +{fmtPct(untungPct)}</span>
            </div>
            <div className="relative my-1 h-1.5 overflow-hidden rounded-[3px] bg-[rgba(255,255,255,0.06)]">
              <i
                className="absolute inset-y-0 left-0 bg-[var(--red)] transition-[width] duration-1000"
                style={{ width: barOn ? `${rugiWidth}%` : '0%' }}
              />
              <i
                className="absolute inset-y-0 right-0 bg-[var(--cyan)] transition-[width] duration-1000"
                style={{ width: barOn ? `${untungWidth}%` : '0%' }}
              />
            </div>
            {ratio != null ? (
              <div className="text-[var(--muted)]">
                Potensi untung ±{ratio.toFixed(1).replace('.', ',')}× dari potensi rugi
              </div>
            ) : null}
          </div>
        ) : plan.summary ? (
          <div className={`${reveal(showRr)} mt-2 text-[var(--muted)]`}>{plan.summary}</div>
        ) : null}

        {entries.length > 0 ? (
          <table className={`${reveal(showTable)} mt-2 w-full border-collapse text-[12px]`}>
            <tbody>
              {entries.map((entry, index) => (
                <tr key={index}>
                  <td className="border-t border-[var(--line)] py-[5px] pr-2">{entry.label}</td>
                  <td className="border-t border-[var(--line)] py-[5px] pr-2">
                    {entry.price || '—'}
                  </td>
                  <td className="border-t border-[var(--line)] py-[5px] text-right">
                    {entry.allocation !== null && entry.allocation !== undefined
                      ? `${Math.round(entry.allocation)}%`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}

        <div className="mt-1.5 text-[11px] text-[var(--dim)]">
          {symbol} · berdasarkan data pasar yang tersedia
        </div>

        {plan.narrative ? (
          <details className="mt-1.5">
            <summary className="cursor-pointer text-[11px] text-[var(--dim)]">
              Detail analisis
            </summary>
            <p className="mt-1 whitespace-pre-wrap text-[11.5px] leading-relaxed text-[var(--muted)]">
              {plan.narrative}
            </p>
          </details>
        ) : null}
      </div>
    </div>
  )
}
