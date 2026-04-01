import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const priorityConfig: Record<number, { color: string; label: string }> = {
  0: { color: "bg-zinc-500", label: "None" },
  1: { color: "bg-red-500", label: "Urgent" },
  2: { color: "bg-orange-500", label: "High" },
  3: { color: "bg-yellow-500", label: "Medium" },
  4: { color: "bg-blue-500", label: "Low" },
}

export function PriorityIcon({ value }: { value: number }) {
  const config = priorityConfig[value] ?? priorityConfig[0]

  return (
    <Tooltip>
      <TooltipTrigger className="inline-flex items-center gap-1.5 cursor-default">
        <span className={cn("h-2 w-2 rounded-full", config.color)} />
        <span className="text-sm text-muted-foreground">{config.label}</span>
      </TooltipTrigger>
      <TooltipContent>Priority: {config.label}</TooltipContent>
    </Tooltip>
  )
}
