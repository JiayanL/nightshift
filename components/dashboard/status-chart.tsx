"use client"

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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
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
                  backgroundColor: "#27272a",
                  border: "1px solid #3f3f46",
                  borderRadius: "8px",
                  color: "#fafafa",
                }}
              />
              <Legend
                formatter={(value: string) => (
                  <span className="text-sm text-muted-foreground">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
