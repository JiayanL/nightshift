import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/issues/status-badge"
import { PriorityIcon } from "@/components/issues/priority-icon"
import { ExternalLink } from "lucide-react"
import type { LinearIssue } from "@/lib/types"

interface RecentIssuesProps {
  issues: LinearIssue[]
}

export function RecentIssues({ issues }: RecentIssuesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Recently Updated
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="flex items-start justify-between gap-4 rounded-md border border-border p-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    {issue.id}
                  </span>
                  <StatusBadge status={issue.status} />
                  <PriorityIcon value={issue.priority.value} />
                </div>
                <a
                  href={issue.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-sm font-medium hover:underline"
                >
                  <span className="line-clamp-1">{issue.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                </a>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {new Date(issue.updatedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
