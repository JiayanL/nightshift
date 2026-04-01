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
