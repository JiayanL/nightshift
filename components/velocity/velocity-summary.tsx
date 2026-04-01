import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Timer, TrendingUp, Archive, CalendarClock } from "lucide-react"
import type { VelocityStats } from "@/lib/types"

interface VelocitySummaryProps {
  stats: VelocityStats
}

export function VelocitySummary({ stats }: VelocitySummaryProps) {
  const forecastLabel =
    stats.forecastWeeks < 0
      ? "N/A"
      : stats.forecastWeeks === 1
        ? "~1 week"
        : `~${stats.forecastWeeks} weeks`

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-[13px] font-medium text-muted-foreground">
            Avg Cycle Time
          </CardTitle>
          <Timer className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{stats.avgCycleTime}d</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-[13px] font-medium text-muted-foreground">
            Median Cycle Time
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{stats.medianCycleTime}d</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-[13px] font-medium text-muted-foreground">
            Backlog + In Progress
          </CardTitle>
          <Archive className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">
            {stats.backlogCount + stats.inProgressCount}
          </div>
          <p className="text-xs text-muted-foreground">
            {stats.backlogCount} backlog · {stats.inProgressCount} active
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-[13px] font-medium text-muted-foreground">
            Backlog Forecast
          </CardTitle>
          <CalendarClock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{forecastLabel}</div>
          <p className="text-xs text-muted-foreground">at current velocity</p>
        </CardContent>
      </Card>
    </div>
  )
}
