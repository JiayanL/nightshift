"use client"

import { useSyncExternalStore, useCallback } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { CycleTimeEntry } from "@/lib/types"

function useDarkMode() {
  const subscribe = useCallback((cb: () => void) => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    mq.addEventListener("change", cb)
    return () => mq.removeEventListener("change", cb)
  }, [])
  const getSnapshot = () => window.matchMedia("(prefers-color-scheme: dark)").matches
  const getServerSnapshot = () => false
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

const BUCKETS = [
  { label: "<1d", max: 1 },
  { label: "1-3d", max: 3 },
  { label: "3-7d", max: 7 },
  { label: "1-2w", max: 14 },
  { label: "2-4w", max: 28 },
  { label: "4w+", max: Infinity },
]

interface CycleDistributionChartProps {
  completedIssues: CycleTimeEntry[]
}

export function CycleDistributionChart({ completedIssues }: CycleDistributionChartProps) {
  const isDark = useDarkMode()

  const data = BUCKETS.map((bucket, idx) => {
    const min = idx === 0 ? 0 : BUCKETS[idx - 1].max
    const count = completedIssues.filter(
      (e) => e.totalDays >= min && e.totalDays < bucket.max,
    ).length
    return { label: bucket.label, count }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[13px] font-medium text-muted-foreground">
          Cycle Time Distribution
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: isDark ? "#a1a1aa" : "#71717a" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: isDark ? "#a1a1aa" : "#71717a" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? "oklch(0.22 0.006 260)" : "#ffffff",
                  border: isDark
                    ? "1px solid oklch(1 0 0 / 10%)"
                    : "1px solid oklch(0 0 0 / 10%)",
                  borderRadius: "6px",
                  color: isDark ? "#e5e5e5" : "#1a1a1a",
                  fontSize: "13px",
                  padding: "6px 10px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                }}
                formatter={(value: number) => [`${value} issues`, "Count"]}
              />
              <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
