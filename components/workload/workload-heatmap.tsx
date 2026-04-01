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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { AssigneeWorkload } from "@/lib/types"

interface WorkloadHeatmapProps {
  assignees: AssigneeWorkload[]
  statuses: string[]
}

const capacityColors = {
  green: "bg-green-500/20 text-green-600 dark:text-green-400",
  yellow: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
  red: "bg-red-500/20 text-red-600 dark:text-red-400",
}

function heatColor(count: number): string {
  if (count === 0) return ""
  if (count <= 2) return "bg-accent/10"
  if (count <= 5) return "bg-accent/25"
  return "bg-accent/40"
}

export function WorkloadHeatmap({ assignees, statuses }: WorkloadHeatmapProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[13px] font-medium text-muted-foreground">
          Assignee × Status Heatmap
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs min-w-[140px]">Assignee</TableHead>
                <TableHead className="text-xs text-center min-w-[70px]">Score</TableHead>
                <TableHead className="text-xs text-center min-w-[80px]">Capacity</TableHead>
                {statuses.map((s) => (
                  <TableHead key={s} className="text-xs text-center min-w-[60px]">
                    {s}
                  </TableHead>
                ))}
                <TableHead className="text-xs text-center min-w-[60px]">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignees.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={statuses.length + 4}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No assigned issues found.
                  </TableCell>
                </TableRow>
              ) : (
                assignees.map((a) => (
                  <TableRow key={a.assignee}>
                    <TableCell className="font-medium text-sm">{a.assignee}</TableCell>
                    <TableCell className="text-center text-sm tabular-nums">
                      {a.weightedScore}
                    </TableCell>
                    <TableCell className="text-center">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${capacityColors[a.capacityLevel]}`}
                      >
                        {a.capacityLevel}
                      </span>
                    </TableCell>
                    {statuses.map((s) => {
                      const count = a.byStatus[s] ?? 0
                      return (
                        <TableCell
                          key={s}
                          className={`text-center text-sm tabular-nums ${heatColor(count)}`}
                        >
                          <Tooltip>
                            <TooltipTrigger className="cursor-default">
                              {count || "–"}
                            </TooltipTrigger>
                            <TooltipContent>
                              {a.assignee}: {count} in {s}
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                      )
                    })}
                    <TableCell className="text-center text-sm font-medium tabular-nums">
                      {a.issueCount}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
