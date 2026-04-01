import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const priorityConfig: Record<number, { color: string; label: string; bars: number }> = {
  0: { color: "bg-zinc-600", label: "None", bars: 0 },
  1: { color: "bg-red-500", label: "Urgent", bars: 4 },
  2: { color: "bg-orange-500", label: "High", bars: 3 },
  3: { color: "bg-yellow-500", label: "Medium", bars: 2 },
  4: { color: "bg-blue-400", label: "Low", bars: 1 },
}

export function PriorityIcon({ value }: { value: number }) {
  const config = priorityConfig[value] ?? priorityConfig[0]

  return (
    <Tooltip>
      <TooltipTrigger className="inline-flex items-end gap-[2px] cursor-default h-4">
        {[1, 2, 3, 4].map((bar) => (
          <span
            key={bar}
            className={cn(
              "w-[3px] rounded-[1px] transition-colors",
              bar <= config.bars ? config.color : "bg-zinc-300 dark:bg-zinc-700/50"
            )}
            style={{ height: `${bar * 3 + 2}px` }}
          />
        ))}
      </TooltipTrigger>
      <TooltipContent>{config.label}</TooltipContent>
    </Tooltip>
  )
}
