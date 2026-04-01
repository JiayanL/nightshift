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
  Legend,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { AssigneeWorkload } from "@/lib/types"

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

const priorityColors: Record<string, string> = {
  Urgent: "#ef4444",
  High: "#f97316",
  Medium: "#eab308",
  Low: "#3b82f6",
  None: "#71717a",
}

interface PriorityBreakdownProps {
  assignees: AssigneeWorkload[]
}

export function PriorityBreakdown({ assignees }: PriorityBreakdownProps) {
  const isDark = useDarkMode()

  const data = assignees.slice(0, 10).map((a) => ({
    name: a.assignee.split(" ")[0],
    Urgent: a.byPriority["Urgent"] ?? 0,
    High: a.byPriority["High"] ?? 0,
    Medium: a.byPriority["Medium"] ?? 0,
    Low: a.byPriority["Low"] ?? 0,
    None: a.byPriority["None"] ?? 0,
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[13px] font-medium text-muted-foreground">
          Priority Breakdown by Assignee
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
                dataKey="name"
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
              />
              <Legend
                formatter={(value: string) => (
                  <span className="text-[13px] text-muted-foreground">{value}</span>
                )}
              />
              {Object.entries(priorityColors).map(([name, color]) => (
                <Bar key={name} dataKey={name} stackId="a" fill={color} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
