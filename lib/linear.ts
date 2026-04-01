import type {
  LinearIssue,
  DashboardStats,
  StatusCount,
  PriorityCount,
  AssigneeWorkload,
  WorkloadStats,
} from "./types"

const LINEAR_API_URL = "https://api.linear.app/graphql"

function getApiKey(): string {
  const apiKey = process.env.LINEAR_API_KEY
  if (!apiKey) {
    throw new Error("LINEAR_API_KEY environment variable is not set")
  }
  return apiKey
}

interface RawIssueNode {
  identifier: string
  title: string
  description: string | null
  priority: number
  url: string
  createdAt: string
  updatedAt: string
  state: { name: string; type: string } | null
  assignee: { name: string } | null
  creator: { name: string } | null
  team: { name: string; id: string } | null
  labels: { nodes: { name: string }[] }
}

interface GraphQLResponse {
  data: {
    issues: {
      nodes: RawIssueNode[]
      pageInfo: {
        hasNextPage: boolean
        endCursor: string | null
      }
    }
  }
  errors?: { message: string }[]
}

const ISSUES_QUERY = `
  query FetchIssues($first: Int!, $after: String) {
    issues(first: $first, after: $after) {
      nodes {
        identifier
        title
        description
        priority
        url
        createdAt
        updatedAt
        state {
          name
          type
        }
        assignee {
          name
        }
        creator {
          name
        }
        team {
          name
          id
        }
        labels {
          nodes {
            name
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`

async function linearQuery(query: string, variables: Record<string, unknown>): Promise<GraphQLResponse> {
  const res = await fetch(LINEAR_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: getApiKey(),
    },
    body: JSON.stringify({ query, variables }),
  })

  if (!res.ok) {
    throw new Error(`Linear API error: ${res.status} ${res.statusText}`)
  }

  const json = await res.json() as GraphQLResponse
  if (json.errors?.length) {
    throw new Error(`Linear GraphQL error: ${json.errors[0].message}`)
  }

  return json
}

export async function fetchAllIssues(): Promise<LinearIssue[]> {
  const allIssues: LinearIssue[] = []
  let hasNextPage = true
  let cursor: string | undefined

  while (hasNextPage) {
    const response = await linearQuery(ISSUES_QUERY, { first: 100, after: cursor })
    const { nodes, pageInfo } = response.data.issues

    for (const issue of nodes) {
      allIssues.push({
        id: issue.identifier,
        title: issue.title,
        description: issue.description ?? null,
        status: issue.state?.name ?? "Unknown",
        statusType: issue.state?.type ?? "unknown",
        priority: {
          value: issue.priority,
          name: priorityName(issue.priority),
        },
        labels: issue.labels.nodes.map((l) => l.name),
        url: issue.url,
        createdAt: issue.createdAt,
        updatedAt: issue.updatedAt,
        createdBy: issue.creator?.name ?? null,
        assignee: issue.assignee?.name ?? null,
        team: issue.team?.name ?? "Unknown",
        teamId: issue.team?.id ?? "",
      })
    }

    hasNextPage = pageInfo.hasNextPage
    cursor = pageInfo.endCursor ?? undefined
  }

  return allIssues
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const issues = await fetchAllIssues()

  const statusMap = new Map<string, StatusCount>()
  const priorityMap = new Map<number, PriorityCount>()

  for (const issue of issues) {
    const existing = statusMap.get(issue.status)
    if (existing) {
      existing.count++
    } else {
      statusMap.set(issue.status, {
        name: issue.status,
        type: issue.statusType,
        count: 1,
      })
    }

    const pExisting = priorityMap.get(issue.priority.value)
    if (pExisting) {
      pExisting.count++
    } else {
      priorityMap.set(issue.priority.value, {
        name: issue.priority.name,
        value: issue.priority.value,
        count: 1,
      })
    }
  }

  const byStatus = Array.from(statusMap.values()).sort((a, b) =>
    statusOrder(a.name) - statusOrder(b.name)
  )
  const byPriority = Array.from(priorityMap.values()).sort((a, b) => a.value - b.value)

  const recentIssues = [...issues]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5)

  return {
    total: issues.length,
    byStatus,
    byPriority,
    recentIssues,
  }
}

function priorityName(value: number): string {
  switch (value) {
    case 0: return "None"
    case 1: return "Urgent"
    case 2: return "High"
    case 3: return "Medium"
    case 4: return "Low"
    default: return "Unknown"
  }
}

function statusOrder(name: string): number {
  const order: Record<string, number> = {
    "Backlog": 0,
    "Triaged": 1,
    "Approved": 2,
    "Todo": 3,
    "In Progress": 4,
    "PR Created": 5,
    "In Review": 6,
    "Merged": 7,
    "Done": 8,
    "Rejected": 9,
    "Canceled": 10,
    "Duplicate": 11,
  }
  return order[name] ?? 99
}

// ─── Team Workload Heatmap ───────────────────────────────────────────

const TERMINAL_STATUSES = new Set(["Done", "Merged", "Rejected", "Canceled", "Duplicate"])

const PRIORITY_WEIGHTS: Record<number, number> = {
  0: 0.5, // None
  1: 4,   // Urgent
  2: 3,   // High
  3: 2,   // Medium
  4: 1,   // Low
}

function capacityLevel(score: number): "green" | "yellow" | "red" {
  if (score <= 10) return "green"
  if (score <= 20) return "yellow"
  return "red"
}

export async function fetchWorkloadStats(): Promise<WorkloadStats> {
  const issues = await fetchAllIssues()

  const activeIssues = issues.filter((i) => !TERMINAL_STATUSES.has(i.status))
  const unassignedCount = activeIssues.filter((i) => !i.assignee).length

  const assigneeMap = new Map<string, { issues: typeof activeIssues }>()
  const statusSet = new Set<string>()

  for (const issue of activeIssues) {
    if (!issue.assignee) continue
    statusSet.add(issue.status)
    const entry = assigneeMap.get(issue.assignee)
    if (entry) {
      entry.issues.push(issue)
    } else {
      assigneeMap.set(issue.assignee, { issues: [issue] })
    }
  }

  const statuses = Array.from(statusSet).sort((a, b) => statusOrder(a) - statusOrder(b))

  const assignees: AssigneeWorkload[] = Array.from(assigneeMap.entries())
    .map(([assignee, { issues: assigneeIssues }]) => {
      const byStatus: Record<string, number> = {}
      const byPriority: Record<string, number> = {}
      let weightedScore = 0

      for (const issue of assigneeIssues) {
        byStatus[issue.status] = (byStatus[issue.status] ?? 0) + 1
        byPriority[issue.priority.name] = (byPriority[issue.priority.name] ?? 0) + 1
        weightedScore += PRIORITY_WEIGHTS[issue.priority.value] ?? 1
      }

      return {
        assignee,
        issueCount: assigneeIssues.length,
        weightedScore: Math.round(weightedScore * 10) / 10,
        capacityLevel: capacityLevel(Math.round(weightedScore * 10) / 10),
        byStatus,
        byPriority,
      }
    })
    .sort((a, b) => b.weightedScore - a.weightedScore)

  return {
    assignees,
    unassignedCount,
    totalActive: activeIssues.length,
    statuses,
  }
}
