import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, CheckCircle2, Inbox } from "lucide-react"
import type { ReviewStats } from "@/lib/types"

interface ReviewSummaryProps {
  stats: ReviewStats
}

export function ReviewSummary({ stats }: ReviewSummaryProps) {
  const cards = [
    {
      title: "Pending Review",
      value: stats.pendingCount,
      icon: Inbox,
      color: "text-orange-400",
    },
    {
      title: "Total Flagged",
      value: stats.items.length,
      icon: Eye,
      color: "text-accent",
    },
    {
      title: "Review Rules",
      value: 5,
      icon: CheckCircle2,
      color: "text-green-400",
    },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-3">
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
