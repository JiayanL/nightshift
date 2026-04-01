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
