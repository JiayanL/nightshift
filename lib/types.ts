export interface LinearIssue {
  id: string
  title: string
  description: string | null
  status: string
  statusType: string
  priority: {
    value: number
    name: string
  }
  labels: string[]
  url: string
  createdAt: string
  updatedAt: string
  createdBy: string | null
  assignee: string | null
  team: string
  teamId: string
}

export interface StatusCount {
  name: string
  type: string
  count: number
}

export interface PriorityCount {
  name: string
  value: number
  count: number
}

export interface DashboardStats {
  total: number
  byStatus: StatusCount[]
  byPriority: PriorityCount[]
  recentIssues: LinearIssue[]
}

// Stale Issue Detector
export interface StalenessThreshold {
  status: string
  days: number
}

export interface StaleIssue {
  issue: LinearIssue
  staleDays: number
  threshold: number
}

export interface BottleneckSummary {
  status: string
  staleCount: number
  totalCount: number
}

export interface StaleIssueStats {
  staleIssues: StaleIssue[]
  bottlenecks: BottleneckSummary[]
  totalStale: number
  totalActive: number
}

// Cycle Time Analytics
export interface CycleTimeEntry {
  issue: LinearIssue
  totalDays: number
}

export interface WeeklyThroughput {
  weekLabel: string
  weekStart: string
  count: number
}

export interface VelocityStats {
  avgCycleTime: number
  medianCycleTime: number
  completedIssues: CycleTimeEntry[]
  weeklyThroughput: WeeklyThroughput[]
  backlogCount: number
  inProgressCount: number
  forecastWeeks: number
}

// Team Workload Heatmap
export interface AssigneeWorkload {
  assignee: string
  issueCount: number
  weightedScore: number
  capacityLevel: "green" | "yellow" | "red"
  byStatus: Record<string, number>
  byPriority: Record<string, number>
}

export interface WorkloadStats {
  assignees: AssigneeWorkload[]
  unassignedCount: number
  totalActive: number
  statuses: string[]
}

// Process Mining (State Machine)
export const PROCESS_STATES = [
  "Backlog",
  "Triaged",
  "Approved",
  "In Progress",
  "PR Created",
  "In Review",
  "Merged",
  "Rejected",
] as const

export type ProcessState = (typeof PROCESS_STATES)[number]

export interface StateTransition {
  fromState: string
  toState: string
  createdAt: string
}

export interface IssueStateHistory {
  issueId: string
  issueTitle: string
  issueUrl: string
  transitions: StateTransition[]
  timeInState: Record<string, number> // state name → days
  currentState: string
}

export interface ProcessMiningStats {
  issues: IssueStateHistory[]
  avgTimeInState: Record<string, number> // state name → avg days
  medianTimeInState: Record<string, number>
  transitionCounts: Record<string, number> // "fromState→toState" → count
  issueCount: number
}

// Human Review
export type ReviewReason =
  | "low_confidence"
  | "ambiguous_scope"
  | "missing_context"
  | "conflicting_signals"
  | "manual_flag"

export type ReviewDecision = "approve" | "reject" | "defer"

export interface ReviewItem {
  issue: LinearIssue
  reason: ReviewReason
  reasonDetail: string
  confidence: number | null
  flaggedAt: string
  suggestedAction: string
}

export interface ReviewStats {
  items: ReviewItem[]
  pendingCount: number
}

// Devin Playbooks
export interface Playbook {
  id: string
  title: string
  macro: string
  description: string
  icon: string
  promptPlaceholder?: string
}
