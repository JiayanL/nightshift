import { AlertTriangle, HelpCircle, FileQuestion, GitCompare, Flag } from "lucide-react"
import type { ReviewReason } from "@/lib/types"

const reasonConfig: Record<
  ReviewReason,
  { label: string; color: string; icon: React.ComponentType<{ className?: string }> }
> = {
  low_confidence: {
    label: "Low Confidence",
    color: "text-yellow-600 dark:text-yellow-400 bg-yellow-500/10",
    icon: AlertTriangle,
  },
  ambiguous_scope: {
    label: "Ambiguous Scope",
    color: "text-orange-600 dark:text-orange-400 bg-orange-500/10",
    icon: HelpCircle,
  },
  missing_context: {
    label: "Missing Context",
    color: "text-red-600 dark:text-red-400 bg-red-500/10",
    icon: FileQuestion,
  },
  conflicting_signals: {
    label: "Conflicting Signals",
    color: "text-purple-600 dark:text-purple-400 bg-purple-500/10",
    icon: GitCompare,
  },
  manual_flag: {
    label: "Flagged",
    color: "text-blue-600 dark:text-blue-400 bg-blue-500/10",
    icon: Flag,
  },
}

export function ReasonBadge({ reason }: { reason: ReviewReason }) {
  const config = reasonConfig[reason]
  const Icon = config.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium ${config.color}`}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  )
}
