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
import type { WeeklyThroughput } from "@/lib/types"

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

interface ThroughputChartProps {
  data: WeeklyThroughput[]
}

export function ThroughputChart({ data }: ThroughputChartProps) {
  const isDark = useDarkMode()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[13px] font-medium text-muted-foreground">
          Weekly Throughput (last 12 weeks)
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
                dataKey="weekLabel"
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
                formatter={(value: number) => [`${value} issues`, "Completed"]}
              />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
