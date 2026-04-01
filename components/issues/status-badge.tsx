import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const statusColors: Record<string, string> = {
  "Backlog": "bg-zinc-500/20 text-zinc-400 border-zinc-500/30",
  "Triaged": "bg-blue-500/20 text-blue-400 border-blue-500/30",
  "Approved": "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  "Todo": "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  "In Progress": "bg-orange-500/20 text-orange-400 border-orange-500/30",
  "PR Created": "bg-purple-500/20 text-purple-400 border-purple-500/30",
  "In Review": "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  "Merged": "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  "Done": "bg-green-500/20 text-green-400 border-green-500/30",
  "Rejected": "bg-red-500/20 text-red-400 border-red-500/30",
  "Canceled": "bg-red-500/20 text-red-300 border-red-500/30",
  "Duplicate": "bg-zinc-500/20 text-zinc-500 border-zinc-500/30",
}

export function StatusBadge({ status }: { status: string }) {
  const colors = statusColors[status] ?? "bg-zinc-500/20 text-zinc-400 border-zinc-500/30"

  return (
    <Badge
      variant="outline"
      className={cn("text-xs font-medium", colors)}
    >
      {status}
    </Badge>
  )
}
