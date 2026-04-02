"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ProcessMiningStats } from "@/lib/types"
import { PROCESS_STATES } from "@/lib/types"

interface TimeInStateSummaryProps {
  stats: ProcessMiningStats
}

function heatColor(value: number, max: number): string {
  if (max === 0 || value === 0) return ""
  const intensity = Math.min(1, value / max)
  return `oklch(0.577 0.245 27.325 / ${intensity * 0.25})`
}

export function TimeInStateSummary({ stats }: TimeInStateSummaryProps) {
  const maxAvg = Math.max(...PROCESS_STATES.map((s) => stats.avgTimeInState[s] ?? 0))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[13px] font-medium text-muted-foreground">
          Average Days in Each State ({stats.issueCount} issues)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">State</TableHead>
                <TableHead className="text-xs text-right">Avg Days</TableHead>
                <TableHead className="text-xs text-right">Median Days</TableHead>
                <TableHead className="text-xs w-[40%]">Distribution</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PROCESS_STATES.map((state) => {
                const avg = stats.avgTimeInState[state] ?? 0
                const med = stats.medianTimeInState[state] ?? 0
                const barWidth = maxAvg > 0 ? (avg / maxAvg) * 100 : 0

                return (
                  <TableRow key={state}>
                    <TableCell className="text-sm font-medium">{state}</TableCell>
                    <TableCell
                      className="text-sm text-right font-mono"
                      style={{ backgroundColor: heatColor(avg, maxAvg) }}
                    >
                      {avg}d
                    </TableCell>
                    <TableCell className="text-sm text-right font-mono text-muted-foreground">
                      {med}d
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-accent transition-all"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
