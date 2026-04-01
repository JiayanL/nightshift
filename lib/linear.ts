import { LinearClient } from "@linear/sdk"
import type { LinearIssue, DashboardStats, StatusCount, PriorityCount } from "./types"

function getClient(): LinearClient {
  const apiKey = process.env.LINEAR_API_KEY
  if (!apiKey) {
    throw new Error("LINEAR_API_KEY environment variable is not set")
  }
  return new LinearClient({ apiKey })
}

export async function fetchAllIssues(): Promise<LinearIssue[]> {
  const client = getClient()
  const allIssues: LinearIssue[] = []
  let hasNextPage = true
  let cursor: string | undefined

  while (hasNextPage) {
    const issues = await client.issues({
      first: 100,
      after: cursor,
      orderBy: client.constructor ? undefined : undefined,
    })

    const nodes = issues.nodes
    for (const issue of nodes) {
      const state = await issue.state
      const assignee = await issue.assignee
      const creator = await issue.creator
      const team = await issue.team
      const labels = await issue.labels()

      allIssues.push({
        id: issue.identifier,
        title: issue.title,
        description: issue.description ?? null,
        status: state?.name ?? "Unknown",
        statusType: state?.type ?? "unknown",
        priority: {
          value: issue.priority,
          name: priorityName(issue.priority),
        },
        labels: labels.nodes.map((l) => l.name),
        url: issue.url,
        createdAt: issue.createdAt.toISOString(),
        updatedAt: issue.updatedAt.toISOString(),
        createdBy: creator?.name ?? null,
        assignee: assignee?.name ?? null,
        team: team?.name ?? "Unknown",
        teamId: team?.id ?? "",
      })
    }

    hasNextPage = issues.pageInfo.hasNextPage
    cursor = issues.pageInfo.endCursor ?? undefined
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
