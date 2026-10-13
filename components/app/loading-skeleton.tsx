'use client'

export function StockDetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="border border-[var(--line)] bg-[#0d1117] p-6">
        <div className="h-3 w-40 bg-white/5 rounded-none" />
        <div className="mt-4 flex items-baseline justify-between">
          <div className="space-y-2">
            <div className="h-8 w-28 bg-white/10" />
            <div className="h-6 w-36 bg-white/5" />
          </div>
          <div className="flex gap-2">
            <div className="h-8 w-24 bg-white/5" />
            <div className="h-8 w-20 bg-white/5" />
          </div>
        </div>
      </div>

      {/* Chart Skeleton */}
      <div className="border border-[var(--line)] bg-[#0d1117] p-6 h-[340px] flex flex-col justify-between">
        <div className="flex justify-between">
          <div className="h-4 w-32 bg-white/5" />
          <div className="h-6 w-48 bg-white/5" />
        </div>
        <div className="h-[200px] w-full bg-white/[0.02] border border-white/5" />
        <div className="flex justify-between">
          <div className="h-3 w-28 bg-white/5" />
          <div className="h-3 w-36 bg-white/5" />
        </div>
      </div>

      {/* Metrics Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-[var(--line)] bg-[#0d1117] p-6 h-[260px] space-y-4">
          <div className="h-4 w-36 bg-white/5" />
          <div className="grid grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-14 bg-white/5" />
            ))}
          </div>
        </div>
        <div className="border border-[var(--line)] bg-[#0d1117] p-6 h-[260px] space-y-3">
          <div className="h-4 w-36 bg-white/5" />
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-8 bg-white/5" />
          ))}
        </div>
      </div>
    </div>
  )
}
