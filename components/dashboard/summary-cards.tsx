import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ListTodo, Loader, Archive, CheckCircle2 } from "lucide-react"
import type { StatusCount } from "@/lib/types"

interface SummaryCardsProps {
  total: number
  byStatus: StatusCount[]
}

export function SummaryCards({ total, byStatus }: SummaryCardsProps) {
  const inProgress = byStatus
    .filter((s) => s.type === "started")
    .reduce((sum, s) => sum + s.count, 0)
  const backlog = byStatus
    .filter((s) => s.type === "backlog" || s.type === "unstarted")
    .reduce((sum, s) => sum + s.count, 0)
  const completed = byStatus
    .filter((s) => s.type === "completed")
    .reduce((sum, s) => sum + s.count, 0)

  const cards = [
    {
      title: "Total Issues",
      value: total,
      icon: ListTodo,
      color: "text-foreground",
    },
    {
      title: "In Progress",
      value: inProgress,
      icon: Loader,
      color: "text-orange-400",
    },
    {
      title: "Backlog",
      value: backlog,
      icon: Archive,
      color: "text-zinc-400",
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle2,
      color: "text-green-400",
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
