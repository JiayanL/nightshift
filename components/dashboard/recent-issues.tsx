import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/issues/status-badge"
import { PriorityIcon } from "@/components/issues/priority-icon"
import { ExternalLink } from "lucide-react"
import type { LinearIssue } from "@/lib/types"

function relativeTime(dateStr: string): string {
  const now = Date.now()
  const date = new Date(dateStr).getTime()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  const months = Math.floor(days / 30)
  return `${months}mo ago`
}

interface RecentIssuesProps {
  issues: LinearIssue[]
}

export function RecentIssues({ issues }: RecentIssuesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[13px] font-medium text-muted-foreground">
          Recently Updated
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="divide-y divide-border">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {issue.id}
                  </span>
                  <StatusBadge status={issue.status} />
                  <PriorityIcon value={issue.priority.value} />
                </div>
                <a
                  href={issue.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-[13px] font-medium hover:underline"
                >
                  <span className="line-clamp-1">{issue.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                </a>
              </div>
              <span className="shrink-0 text-[11px] text-muted-foreground">
                {relativeTime(issue.updatedAt)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
