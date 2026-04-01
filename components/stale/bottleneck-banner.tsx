import { AlertTriangle } from "lucide-react"
import type { BottleneckSummary } from "@/lib/types"

interface BottleneckBannerProps {
  bottlenecks: BottleneckSummary[]
}

export function BottleneckBanner({ bottlenecks }: BottleneckBannerProps) {
  if (bottlenecks.length === 0) {
    return (
      <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4">
        <p className="text-[13px] text-green-600 dark:text-green-400 font-medium">
          No bottlenecks detected — all statuses are within their thresholds.
        </p>
      </div>
    )
  }

  const top = bottlenecks[0]

  return (
    <div className="rounded-lg border border-orange-500/20 bg-orange-500/5 p-4 space-y-2">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-orange-500 shrink-0" />
        <p className="text-[13px] font-medium text-orange-700 dark:text-orange-300">
          {top.staleCount} issue{top.staleCount !== 1 ? "s" : ""} stuck in{" "}
          <span className="font-semibold">{top.status}</span> — this is your
          current bottleneck
        </p>
      </div>
      {bottlenecks.length > 1 && (
        <div className="flex flex-wrap gap-2 pl-6">
          {bottlenecks.slice(1).map((b) => (
            <span
              key={b.status}
              className="text-[11px] text-muted-foreground bg-muted px-2 py-0.5 rounded-md"
            >
              {b.status}: {b.staleCount} stale
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
