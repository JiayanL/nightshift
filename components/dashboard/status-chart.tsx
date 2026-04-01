"use client"

import { useSyncExternalStore, useCallback } from "react"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { StatusCount } from "@/lib/types"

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

const statusColors: Record<string, string> = {
  "Backlog": "#71717a",
  "Triaged": "#3b82f6",
  "Approved": "#06b6d4",
  "Todo": "#eab308",
  "In Progress": "#f97316",
  "PR Created": "#a855f7",
  "In Review": "#6366f1",
  "Merged": "#10b981",
  "Done": "#22c55e",
  "Rejected": "#ef4444",
  "Canceled": "#f87171",
  "Duplicate": "#a1a1aa",
}

interface StatusChartProps {
  byStatus: StatusCount[]
}

export function StatusChart({ byStatus }: StatusChartProps) {
  const data = byStatus.filter((s) => s.count > 0)
  const isDark = useDarkMode()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[13px] font-medium text-muted-foreground">
          Issues by Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="count"
                nameKey="name"
              >
                {data.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={statusColors[entry.name] ?? "#71717a"}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? "oklch(0.22 0.006 260)" : "#ffffff",
                  border: isDark ? "1px solid oklch(1 0 0 / 10%)" : "1px solid oklch(0 0 0 / 10%)",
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
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
