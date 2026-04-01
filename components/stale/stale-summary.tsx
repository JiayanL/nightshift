import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, ListTodo, Target, Percent } from "lucide-react"
import type { StaleIssueStats } from "@/lib/types"

interface StaleSummaryProps {
  stats: StaleIssueStats
}

export function StaleSummary({ stats }: StaleSummaryProps) {
  const worstStatus = stats.bottlenecks.length > 0 ? stats.bottlenecks[0].status : "None"
  const staleRate =
    stats.totalActive > 0
      ? Math.round((stats.totalStale / stats.totalActive) * 100)
      : 0

  const cards = [
    {
      title: "Total Stale",
      value: stats.totalStale,
      icon: AlertTriangle,
      color: "text-orange-400",
    },
    {
      title: "Active Issues",
      value: stats.totalActive,
      icon: ListTodo,
      color: "text-foreground",
    },
    {
      title: "Worst Status",
      value: worstStatus,
      icon: Target,
      color: "text-red-400",
    },
    {
      title: "Stale Rate",
      value: `${staleRate}%`,
      icon: Percent,
      color: "text-zinc-400",
    },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-1">
            <CardTitle className="text-[13px] font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon className={`h-3.5 w-3.5 ${card.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight">{card.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
