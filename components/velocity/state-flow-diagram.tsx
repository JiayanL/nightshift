"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { ProcessMiningStats } from "@/lib/types"

interface StateFlowDiagramProps {
  stats: ProcessMiningStats
}

const STATE_COLORS: Record<string, string> = {
  "Backlog": "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30",
  "Triaged": "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  "Approved": "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
  "In Progress": "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  "PR Created": "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30",
  "In Review": "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
  "Merged": "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30",
  "Rejected": "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
}

// Happy-path order (left to right, top row)
const HAPPY_PATH = ["Backlog", "Triaged", "Approved", "In Progress", "PR Created", "In Review", "Merged"] as const

export function StateFlowDiagram({ stats }: StateFlowDiagramProps) {
  const maxTransitionCount = Math.max(1, ...Object.values(stats.transitionCounts))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[13px] font-medium text-muted-foreground">
          State Machine Flow
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Happy path flow */}
          <div className="flex items-center gap-1 overflow-x-auto pb-2">
            {HAPPY_PATH.map((state, i) => {
              const transitionKey =
                i < HAPPY_PATH.length - 1
                  ? `${state}→${HAPPY_PATH[i + 1]}`
                  : null
              const count = transitionKey ? stats.transitionCounts[transitionKey] ?? 0 : 0

              return (
                <div key={state} className="flex items-center gap-1 shrink-0">
                  <div
                    className={`rounded-md border px-3 py-2 text-xs font-medium ${STATE_COLORS[state] ?? ""}`}
                  >
                    <div>{state}</div>
                    <div className="mt-0.5 text-[10px] opacity-70">
                      avg {stats.avgTimeInState[state] ?? 0}d
                    </div>
                  </div>
                  {i < HAPPY_PATH.length - 1 && (
                    <div className="flex flex-col items-center px-0.5">
                      <span className="text-[10px] text-muted-foreground">{count}</span>
                      <svg width="24" height="12" viewBox="0 0 24 12" className="text-muted-foreground">
                        <line x1="0" y1="6" x2="18" y2="6" stroke="currentColor" strokeWidth="1.5" />
                        <polyline points="15,2 20,6 15,10" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Rejected state with arrows from all states */}
          <div className="flex items-center gap-3">
            <div className="text-xs text-muted-foreground shrink-0">
              Any state →
            </div>
            <div
              className={`rounded-md border px-3 py-2 text-xs font-medium ${STATE_COLORS["Rejected"]}`}
            >
              <div>Rejected</div>
              <div className="mt-0.5 text-[10px] opacity-70">
                avg {stats.avgTimeInState["Rejected"] ?? 0}d
              </div>
            </div>
            <div className="text-xs text-muted-foreground">
              ({Object.entries(stats.transitionCounts)
                .filter(([key]) => key.endsWith("→Rejected"))
                .reduce((sum, [, count]) => sum + count, 0)} total rejections)
            </div>
          </div>

          {/* Transition matrix summary */}
          <div>
            <h4 className="text-xs font-medium text-muted-foreground mb-2">
              Transition Counts
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5">
              {Object.entries(stats.transitionCounts)
                .sort(([, a], [, b]) => b - a)
                .map(([key, count]) => {
                  const opacity = Math.max(0.15, count / maxTransitionCount)
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between rounded px-2 py-1 text-[11px] border border-border/50"
                      style={{
                        backgroundColor: `oklch(0.65 0.15 260 / ${opacity * 0.3})`,
                      }}
                    >
                      <span className="truncate mr-1">{key.replace("→", " → ")}</span>
                      <span className="font-mono font-medium shrink-0">{count}</span>
                    </div>
                  )
                })}
            </div>
            {Object.keys(stats.transitionCounts).length === 0 && (
              <p className="text-xs text-muted-foreground">No state transitions found.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
