const statusDotColors: Record<string, string> = {
  "Backlog": "bg-zinc-500",
  "Triaged": "bg-blue-400",
  "Approved": "bg-cyan-400",
  "Todo": "bg-yellow-400",
  "In Progress": "bg-orange-400",
  "PR Created": "bg-purple-400",
  "In Review": "bg-indigo-400",
  "Merged": "bg-emerald-400",
  "Done": "bg-green-400",
  "Rejected": "bg-red-400",
  "Canceled": "bg-red-300",
  "Duplicate": "bg-zinc-400",
}

export function StatusBadge({ status }: { status: string }) {
  const dotColor = statusDotColors[status] ?? "bg-zinc-500"

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full shrink-0 ${dotColor}`} />
      <span className="text-[13px] text-muted-foreground whitespace-nowrap">{status}</span>
    </span>
  )
}
