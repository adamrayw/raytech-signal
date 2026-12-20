'use client'

import { useEffect, useState } from 'react'
import { Activity, Check, RotateCcw } from 'lucide-react'
import type { EntryPlan } from '@/lib/signal-api'

const STEP_LABELS = [
  'Membaca data harga & volume',
  'Mencari support & resistance',
  'Mengecek aliran dana bandar & asing',
  'Menghitung untung vs rugi',
  'Menyusun rencana beli',
]

const STYLE = `
.rtx-fi{opacity:0;transform:translateY(6px);transition:opacity .4s ease,transform .4s ease}
.rtx-fi.rtx-v{opacity:1;transform:none}
.rtx-cursor{display:inline-block;width:6px;height:12px;background:#5DCAA5;vertical-align:-2px;animation:rtx-blink 1s steps(1) infinite}
@keyframes rtx-blink{50%{opacity:0}}
.rtx-spin{width:11px;height:11px;border:1.5px solid #2c3a45;border-top-color:#5DCAA5;border-radius:50%;animation:rtx-r .7s linear infinite}
@keyframes rtx-r{to{transform:rotate(360deg)}}
`

function formatNum(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value)
}

function useCountUp(target: number | null, start: boolean, duration = 700) {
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

function AnimatedNumber({
  target,
  start,
}: {
  target: number | null
  start: boolean
}) {
  const value = useCountUp(target, start)
  if (target === null || target === undefined) return <>—</>
  return <>{formatNum(value)}</>
}

export function EntryAnalysisProgress({ symbol }: { symbol: string }) {
  const [states, setStates] = useState<('idle' | 'on' | 'ok')[]>(() =>
    STEP_LABELS.map(() => 'idle')
  )

  useEffect(() => {
    const timers: number[] = []

    STEP_LABELS.forEach((_, index) => {
      timers.push(
        window.setTimeout(() => {
          setStates((prev) => {
            const next = [...prev]
            next[index] = 'on'
            return next
          })
        }, index * 700)
      )
      timers.push(
        window.setTimeout(() => {
          setStates((prev) => {
            const next = [...prev]
            next[index] = 'ok'
            return next
          })
        }, index * 700 + 650)
      )
    })

    return () => timers.forEach((timer) => clearTimeout(timer))
  }, [])

  const done = states.filter((state) => state === 'ok').length
  const finished = done === STEP_LABELS.length

  return (
    <div className="w-full rounded-xl border border-[#24303a] bg-[#151c22] px-3 py-2.5 text-[12px] leading-relaxed text-[#d6dde3]">
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#5DCAA5]">
        <Activity className="h-3.5 w-3.5" />
        <span>{finished ? 'Analisis selesai' : `Menganalisis ${symbol}…`}</span>
      </div>

      <div className="space-y-1">
        {STEP_LABELS.map((label, index) => {
          const state = states[index]
          const color =
            state === 'idle'
              ? 'text-[#6f7c86]'
              : state === 'on'
                ? 'text-[#d6dde3]'
                : 'text-[#8b98a3]'

          return (
            <div
              key={label}
              className={`flex items-center gap-2 py-0.5 transition-colors ${color}`}
            >
              <span className="flex h-3.5 w-3.5 items-center justify-center">
                {state === 'on' ? (
                  <span className="rtx-spin" />
                ) : state === 'ok' ? (
                  <Check className="h-3.5 w-3.5 text-[#5DCAA5]" />
                ) : null}
              </span>
              <span>{label}</span>
            </div>
          )
        })}
      </div>

      <div className="mt-2 h-[3px] overflow-hidden rounded bg-[#1b242b]">
        <div
          className="h-full bg-[#1D9E75] transition-[width] duration-500"
          style={{ width: `${(done / STEP_LABELS.length) * 100}%` }}
        />
      </div>
    </div>
  )
}

export function EntryPlanCard({
  plan,
  symbol,
}: {
  plan: EntryPlan
  symbol: string
}) {
  const [runKey, setRunKey] = useState(0)

  return (
    <EntryPlanInner
      key={runKey}
      plan={plan}
      symbol={symbol}
      onReplay={() => setRunKey((key) => key + 1)}
    />
  )
}

function EntryPlanInner({
  plan,
  symbol,
  onReplay,
}: {
  plan: EntryPlan
  symbol: string
  onReplay: () => void
}) {
  const [showHeader, setShowHeader] = useState(false)
  const [showGrid, setShowGrid] = useState(false)
  const [showTyping, setShowTyping] = useState(false)
  const [showTable, setShowTable] = useState(false)
  const [typed, setTyped] = useState('')

  const summary = (plan.summary || '').trim()
  const entries = plan.entries ?? []
  const targets = plan.targets ?? []

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setShowHeader(true), 400),
      window.setTimeout(() => setShowGrid(true), 650),
      window.setTimeout(() => setShowTyping(true), 1300),
    ]

    return () => timers.forEach((timer) => clearTimeout(timer))
  }, [])

  useEffect(() => {
    if (!showTyping) return

    if (!summary) {
      setShowTable(true)
      return
    }

    let index = 0
    const interval = window.setInterval(() => {
      index += 1
      setTyped(summary.slice(0, index))

      if (index >= summary.length) {
        window.clearInterval(interval)
        setShowTable(true)
      }
    }, 22)

    return () => window.clearInterval(interval)
  }, [showTyping, summary])

  const risk = (plan.risk_level || '').toLowerCase()
  const riskStyle = risk.includes('tinggi')
    ? 'bg-[#3a1c1c] text-[#F09595]'
    : risk.includes('rendah')
      ? 'bg-[#102e22] text-[#5DCAA5]'
      : 'bg-[#3a2c10] text-[#FAC775]'

  const reveal = (show: boolean) => `rtx-fi${show ? ' rtx-v' : ''}`

  return (
    <div className="w-full">
      <style>{STYLE}</style>

      <div className="w-full rounded-xl border border-[#24303a] bg-[#151c22] px-3 py-2.5 text-[12px] leading-relaxed text-[#d6dde3]">
        <div className={`${reveal(showHeader)} flex items-center justify-between gap-2`}>
          <div className="text-[14px] font-medium">
            {plan.action_label || plan.action_tag || 'Rencana Entry'}
          </div>
          {plan.risk_level ? (
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${riskStyle}`}>
              {plan.risk_level}
            </span>
          ) : null}
        </div>

        <div className={`${reveal(showGrid)} mt-2 grid grid-cols-3 gap-1.5`}>
          <div className="rounded-md bg-[#1b242b] px-2 py-1.5">
            <span className="text-[11px] text-[#8b98a3]">Beli</span>
            <b className="mt-0.5 block text-[14px] font-medium">
              <AnimatedNumber target={plan.buy_low ?? null} start={showGrid} />–
              <AnimatedNumber target={plan.buy_high ?? null} start={showGrid} />
            </b>
          </div>
          <div className="rounded-md bg-[#1b242b] px-2 py-1.5">
            <span className="text-[11px] text-[#8b98a3]">Target</span>
            <b className="mt-0.5 block text-[14px] font-medium text-[#5DCAA5]">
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
          <div className="rounded-md bg-[#1b242b] px-2 py-1.5">
            <span className="text-[11px] text-[#8b98a3]">Batas rugi</span>
            <b className="mt-0.5 block text-[14px] font-medium text-[#F09595]">
              <AnimatedNumber target={plan.stop_loss ?? null} start={showGrid} />
            </b>
          </div>
        </div>

        {summary ? (
          <div className={`${reveal(showTyping)} mt-2 text-[#a9b4bd]`}>
            <span>{typed}</span>
            {showTyping && !showTable ? <span className="rtx-cursor" /> : null}
            {plan.risk_reward && showTable ? (
              <span className="ml-1 text-[#6f7c86]">· R/R {plan.risk_reward}</span>
            ) : null}
          </div>
        ) : null}

        {entries.length > 0 ? (
          <table className={`${reveal(showTable)} mt-2 w-full border-collapse text-[11px]`}>
            <tbody>
              {entries.map((entry, index) => (
                <tr key={index}>
                  <td className="border-t border-[#24303a] py-1 pr-2">{entry.label}</td>
                  <td className="border-t border-[#24303a] py-1 pr-2">
                    {entry.price || '—'}
                  </td>
                  <td className="border-t border-[#24303a] py-1 text-right">
                    {entry.allocation !== null && entry.allocation !== undefined
                      ? `${Math.round(entry.allocation)}%`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-[#556470]">
          {symbol} · rencana entry
        </span>
        <button
          type="button"
          onClick={onReplay}
          className="flex cursor-pointer items-center gap-1 rounded-full border border-[#24303a] bg-[#131a22] px-2 py-1 font-mono text-[10px] text-[#a0adb8] transition-colors hover:border-[#5DCAA5]/50 hover:text-[#f0f6fc]"
        >
          <RotateCcw className="h-3 w-3" />
          Putar ulang
        </button>
      </div>

      {plan.narrative ? (
        <details className="mt-1.5 rounded-md border border-[#24303a] bg-[#0f1418] px-2.5 py-1.5">
          <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-wider text-[#6f7c86]">
            Detail analisis
          </summary>
          <p className="mt-1 whitespace-pre-wrap text-[11.5px] leading-relaxed text-[#a9b4bd]">
            {plan.narrative}
          </p>
        </details>
      ) : null}
    </div>
  )
}
