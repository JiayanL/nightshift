import type {
  LinearIssue,
  DashboardStats,
  StatusCount,
  PriorityCount,
  StalenessThreshold,
  StaleIssue,
  StaleIssueStats,
  BottleneckSummary,
  CycleTimeEntry,
  VelocityStats,
  WeeklyThroughput,
  AssigneeWorkload,
  WorkloadStats,
  IssueStateHistory,
  ProcessMiningStats,
  StateTransition,
  ReviewItem,
  ReviewStats,
  ReviewReason,
} from "./types"
import { PROCESS_STATES } from "./types"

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

interface RawHistoryNode {
  createdAt: string
  fromState: { name: string } | null
  toState: { name: string } | null
}

interface RawIssueWithHistory {
  identifier: string
  title: string
  url: string
  createdAt: string
  state: { name: string } | null
  history: {
    nodes: RawHistoryNode[]
    pageInfo: { hasNextPage: boolean; endCursor: string | null }
  }
}

interface HistoryGraphQLResponse {
  data: {
    issues: {
      nodes: RawIssueWithHistory[]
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

async function linearQueryRaw<T>(query: string, variables: Record<string, unknown>): Promise<T> {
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

  const json = await res.json() as T & { errors?: { message: string }[] }
  if (json.errors?.length) {
    throw new Error(`Linear GraphQL error: ${json.errors[0].message}`)
  }

  return json
}

async function linearQuery(query: string, variables: Record<string, unknown>): Promise<GraphQLResponse> {
  return linearQueryRaw<GraphQLResponse>(query, variables)
}

// ─── In-Memory Cache ─────────────────────────────────────────────────

const CACHE_TTL_MS = 60_000 // 1 minute

let issueCache: { data: LinearIssue[]; timestamp: number } | null = null
let inflightRequest: Promise<LinearIssue[]> | null = null

async function fetchAllIssuesFromAPI(): Promise<LinearIssue[]> {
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

export async function fetchAllIssues(): Promise<LinearIssue[]> {
  if (issueCache && Date.now() - issueCache.timestamp < CACHE_TTL_MS) {
    return issueCache.data
  }

  // Deduplicate concurrent requests: if a fetch is already in-flight, reuse it
  if (inflightRequest) {
    return inflightRequest
  }

  inflightRequest = fetchAllIssuesFromAPI()
    .then((issues) => {
      issueCache = { data: issues, timestamp: Date.now() }
      return issues
    })
    .finally(() => {
      inflightRequest = null
    })

  return inflightRequest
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

// ─── Stale Issue Detector ────────────────────────────────────────────

const DEFAULT_THRESHOLDS: StalenessThreshold[] = [
  { status: "Backlog", days: 14 },
  { status: "Triaged", days: 7 },
  { status: "Approved", days: 5 },
  { status: "Todo", days: 7 },
  { status: "In Progress", days: 5 },
  { status: "PR Created", days: 3 },
  { status: "In Review", days: 3 },
]

export const TERMINAL_STATUSES = new Set(["Done", "Merged", "Rejected", "Canceled", "Duplicate"])

function daysSince(dateStr: string): number {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  return Math.floor((now - then) / (1000 * 60 * 60 * 24))
}

export async function fetchStaleIssueStats(
  thresholds: StalenessThreshold[] = DEFAULT_THRESHOLDS,
): Promise<StaleIssueStats> {
  const issues = await fetchAllIssues()

  const activeIssues = issues.filter((i) => !TERMINAL_STATUSES.has(i.status))
  const thresholdMap = new Map(thresholds.map((t) => [t.status, t.days]))

  const staleIssues: StaleIssue[] = []
  const bottleneckMap = new Map<string, BottleneckSummary>()

  for (const issue of activeIssues) {
    const threshold = thresholdMap.get(issue.status)
    if (threshold === undefined) continue

    const staleDays = daysSince(issue.createdAt)

    if (!bottleneckMap.has(issue.status)) {
      bottleneckMap.set(issue.status, { status: issue.status, staleCount: 0, totalCount: 0 })
    }
    const bn = bottleneckMap.get(issue.status)!
    bn.totalCount++

    if (staleDays >= threshold) {
      staleIssues.push({ issue, staleDays, threshold })
      bn.staleCount++
    }
  }

  staleIssues.sort((a, b) => b.staleDays - a.staleDays)

  const bottlenecks = Array.from(bottleneckMap.values())
    .filter((b) => b.staleCount > 0)
    .sort((a, b) => b.staleCount - a.staleCount)

  return {
    staleIssues,
    bottlenecks,
    totalStale: staleIssues.length,
    totalActive: activeIssues.length,
  }
}

// ─── Cycle Time Analytics ────────────────────────────────────────────

export async function fetchVelocityStats(): Promise<VelocityStats> {
  const issues = await fetchAllIssues()

  const completedIssues: CycleTimeEntry[] = issues
    .filter((i) => i.statusType === "completed")
    .map((issue) => {
      const created = new Date(issue.createdAt).getTime()
      const updated = new Date(issue.updatedAt).getTime()
      const totalDays = Math.max(0, (updated - created) / (1000 * 60 * 60 * 24))
      return { issue, totalDays: Math.round(totalDays * 10) / 10 }
    })
    .sort((a, b) => a.totalDays - b.totalDays)

  const cycleTimes = completedIssues.map((e) => e.totalDays)
  const avgCycleTime =
    cycleTimes.length > 0
      ? Math.round((cycleTimes.reduce((s, v) => s + v, 0) / cycleTimes.length) * 10) / 10
      : 0
  const medianCycleTime =
    cycleTimes.length > 0
      ? cycleTimes[Math.floor(cycleTimes.length / 2)]
      : 0

  // Weekly throughput (last 12 weeks)
  const weeklyThroughput: WeeklyThroughput[] = []
  const now = new Date()
  for (let w = 11; w >= 0; w--) {
    const weekStart = new Date(now)
    weekStart.setDate(weekStart.getDate() - w * 7 - weekStart.getDay())
    weekStart.setHours(0, 0, 0, 0)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 7)

    const count = issues.filter((i) => {
      if (i.statusType !== "completed") return false
      const updated = new Date(i.updatedAt).getTime()
      return updated >= weekStart.getTime() && updated < weekEnd.getTime()
    }).length

    const label = `${weekStart.getMonth() + 1}/${weekStart.getDate()}`
    weeklyThroughput.push({ weekLabel: label, weekStart: weekStart.toISOString(), count })
  }

  const backlogCount = issues.filter(
    (i) => i.statusType === "backlog" || i.statusType === "unstarted",
  ).length
  const inProgressCount = issues.filter((i) => i.statusType === "started").length

  // Forecast: at current avg throughput, how many weeks to clear backlog + in-progress
  const recentWeeks = weeklyThroughput.slice(-4)
  const avgWeeklyThroughput =
    recentWeeks.length > 0
      ? recentWeeks.reduce((s, w) => s + w.count, 0) / recentWeeks.length
      : 0
  const remaining = backlogCount + inProgressCount
  const forecastWeeks =
    avgWeeklyThroughput > 0 ? Math.ceil(remaining / avgWeeklyThroughput) : -1

  return {
    avgCycleTime,
    medianCycleTime,
    completedIssues,
    weeklyThroughput,
    backlogCount,
    inProgressCount,
    forecastWeeks,
  }
}

// ─── Team Workload Heatmap ───────────────────────────────────────────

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

// ─── Process Mining (State Machine) ─────────────────────────────────

const ISSUES_WITH_HISTORY_QUERY = `
  query FetchIssuesWithHistory($first: Int!, $after: String) {
    issues(first: $first, after: $after) {
      nodes {
        identifier
        title
        url
        createdAt
        state {
          name
        }
        history(first: 100) {
          nodes {
            createdAt
            fromState {
              name
            }
            toState {
              name
            }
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

const PROCESS_STATES_SET = new Set<string>(PROCESS_STATES)

function computeTimeInState(
  issueCreatedAt: string,
  currentState: string,
  transitions: StateTransition[],
): Record<string, number> {
  const timeInState: Record<string, number> = {}

  // Sort transitions chronologically (oldest first)
  const sorted = [...transitions].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )

  // Build timeline: issue starts in its first known state at creation time
  const timeline: { state: string; enteredAt: number }[] = []

  if (sorted.length > 0) {
    // The first transition's fromState is the initial state
    const firstFrom = sorted[0].fromState
    if (PROCESS_STATES_SET.has(firstFrom)) {
      timeline.push({ state: firstFrom, enteredAt: new Date(issueCreatedAt).getTime() })
    }
  } else {
    // No transitions — issue has been in its current state since creation
    if (PROCESS_STATES_SET.has(currentState)) {
      timeline.push({ state: currentState, enteredAt: new Date(issueCreatedAt).getTime() })
    }
  }

  for (const t of sorted) {
    if (PROCESS_STATES_SET.has(t.toState)) {
      timeline.push({ state: t.toState, enteredAt: new Date(t.createdAt).getTime() })
    }
  }

  const now = Date.now()
  for (let i = 0; i < timeline.length; i++) {
    const entry = timeline[i]
    const exitTime = i + 1 < timeline.length ? timeline[i + 1].enteredAt : now
    const days = Math.max(0, (exitTime - entry.enteredAt) / (1000 * 60 * 60 * 24))
    timeInState[entry.state] = (timeInState[entry.state] ?? 0) + Math.round(days * 10) / 10
  }

  return timeInState
}

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

export async function fetchProcessMiningStats(): Promise<ProcessMiningStats> {
  const allIssues: RawIssueWithHistory[] = []
  let hasNextPage = true
  let cursor: string | undefined

  while (hasNextPage) {
    const response = await linearQueryRaw<HistoryGraphQLResponse>(
      ISSUES_WITH_HISTORY_QUERY,
      { first: 50, after: cursor },
    )
    const { nodes, pageInfo } = response.data.issues
    allIssues.push(...nodes)
    hasNextPage = pageInfo.hasNextPage
    cursor = pageInfo.endCursor ?? undefined
  }

  const transitionCounts: Record<string, number> = {}
  const issues: IssueStateHistory[] = []

  for (const raw of allIssues) {
    const currentState = raw.state?.name ?? "Unknown"

    // Filter history to only state transitions within our process states
    const stateTransitions: StateTransition[] = raw.history.nodes
      .filter((h) => h.fromState !== null && h.toState !== null)
      .filter(
        (h) =>
          PROCESS_STATES_SET.has(h.fromState!.name) && PROCESS_STATES_SET.has(h.toState!.name),
      )
      .map((h) => ({
        fromState: h.fromState!.name,
        toState: h.toState!.name,
        createdAt: h.createdAt,
      }))

    // Count transitions
    for (const t of stateTransitions) {
      const key = `${t.fromState}→${t.toState}`
      transitionCounts[key] = (transitionCounts[key] ?? 0) + 1
    }

    const timeInState = computeTimeInState(raw.createdAt, currentState, stateTransitions)

    // Only include issues that have been in at least one process state
    if (Object.keys(timeInState).length > 0) {
      issues.push({
        issueId: raw.identifier,
        issueTitle: raw.title,
        issueUrl: raw.url,
        transitions: stateTransitions,
        timeInState,
        currentState,
      })
    }
  }

  // Compute avg and median time-in-state per state
  const avgTimeInState: Record<string, number> = {}
  const medianTimeInState: Record<string, number> = {}

  for (const state of PROCESS_STATES) {
    const values = issues
      .map((i) => i.timeInState[state])
      .filter((v): v is number => v !== undefined && v > 0)

    if (values.length > 0) {
      avgTimeInState[state] =
        Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10
      medianTimeInState[state] = Math.round(median(values) * 10) / 10
    } else {
      avgTimeInState[state] = 0
      medianTimeInState[state] = 0
    }
  }

  return {
    issues,
    avgTimeInState,
    medianTimeInState,
    transitionCounts,
    issueCount: issues.length,
  }
}

// ─── Human Review Queue ─────────────────────────────────────────────

interface ReviewRule {
  match: (issue: LinearIssue) => boolean
  reason: ReviewReason
  detail: (issue: LinearIssue) => string
  suggestedAction: (issue: LinearIssue) => string
}

const REVIEW_RULES: ReviewRule[] = [
  {
    match: (i) => !i.description && !i.assignee && !TERMINAL_STATUSES.has(i.status),
    reason: "missing_context",
    detail: () => "Issue has no description and no assignee",
    suggestedAction: () => "Add a description and assign an owner before triaging",
  },
  {
    match: (i) => i.status === "Triaged" && i.labels.length === 0,
    reason: "ambiguous_scope",
    detail: () => "Issue was triaged but has no labels for categorization",
    suggestedAction: () => "Add labels to clarify scope, then approve",
  },
  {
    match: (i) =>
      (i.priority.value === 1 || i.priority.value === 2) &&
      i.status === "Backlog" &&
      daysSince(i.updatedAt) > 3,
    reason: "conflicting_signals",
    detail: (i) =>
      `${i.priority.name}-priority issue stuck in Backlog for ${daysSince(i.updatedAt)} days`,
    suggestedAction: () => "Approve and assign to move this forward",
  },
  {
    match: (i) =>
      i.status === "Approved" && !i.assignee && daysSince(i.updatedAt) > 7,
    reason: "missing_context",
    detail: (i) =>
      `Approved issue has no assignee after ${daysSince(i.updatedAt)} days`,
    suggestedAction: () => "Assign an owner so work can begin",
  },
  {
    match: (i) =>
      (i.priority.value === 1 || i.priority.value === 2) &&
      !!i.description &&
      i.description.length < 20 &&
      !TERMINAL_STATUSES.has(i.status),
    reason: "ambiguous_scope",
    detail: () => "High-priority issue with minimal description",
    suggestedAction: () => "Expand the description with acceptance criteria",
  },
]

export async function fetchReviewItems(): Promise<ReviewStats> {
  const issues = await fetchAllIssues()

  const activeIssues = issues.filter((i) => !TERMINAL_STATUSES.has(i.status))

  const items: ReviewItem[] = []
  const seen = new Set<string>()

  for (const issue of activeIssues) {
    for (const rule of REVIEW_RULES) {
      if (rule.match(issue) && !seen.has(issue.id)) {
        seen.add(issue.id)
        items.push({
          issue,
          reason: rule.reason,
          reasonDetail: rule.detail(issue),
          confidence: null,
          flaggedAt: issue.updatedAt,
          suggestedAction: rule.suggestedAction(issue),
        })
        break // one flag per issue
      }
    }
  }

  items.sort(
    (a, b) => new Date(b.flaggedAt).getTime() - new Date(a.flaggedAt).getTime(),
  )

  return {
    items,
    pendingCount: items.length,
  }
}

// ─── Linear Mutations ───────────────────────────────────────────────

const UPDATE_ISSUE_STATE_MUTATION = `
  mutation UpdateIssueState($issueId: String!, $stateId: String!) {
    issueUpdate(id: $issueId, input: { stateId: $stateId }) {
      success
    }
  }
`

const ADD_COMMENT_MUTATION = `
  mutation AddComment($issueId: String!, $body: String!) {
    commentCreate(input: { issueId: $issueId, body: $body }) {
      success
    }
  }
`

const ADD_LABEL_MUTATION = `
  mutation AddLabel($issueId: String!, $labelIds: [String!]!) {
    issueUpdate(id: $issueId, input: { labelIds: $labelIds }) {
      success
    }
  }
`

interface TeamStatesResponse {
  data: {
    workflowStates: {
      nodes: { id: string; name: string; team: { id: string } }[]
    }
  }
}

interface TeamLabelsResponse {
  data: {
    issueLabels: {
      nodes: { id: string; name: string }[]
    }
  }
}

interface IssueDetailResponse {
  data: {
    issue: {
      id: string
      team: { id: string }
      labels: { nodes: { id: string }[] }
    }
  }
}

async function getIssueDetail(issueId: string): Promise<IssueDetailResponse> {
  return linearQueryRaw<IssueDetailResponse>(
    `query GetIssue($id: String!) {
      issue(id: $id) {
        id
        team { id }
        labels { nodes { id } }
      }
    }`,
    { id: issueId },
  )
}

async function findStateId(teamId: string, stateName: string): Promise<string | null> {
  const response = await linearQueryRaw<TeamStatesResponse>(
    `query TeamStates($teamId: String!) {
      workflowStates(filter: { team: { id: { eq: $teamId } } }) {
        nodes { id name team { id } }
      }
    }`,
    { teamId },
  )
  const state = response.data.workflowStates.nodes.find((s) => s.name === stateName)
  return state?.id ?? null
}

async function findOrCreateLabelId(name: string): Promise<string | null> {
  const response = await linearQueryRaw<TeamLabelsResponse>(
    `query FindLabel {
      issueLabels(filter: { name: { eq: "${name}" } }) {
        nodes { id name }
      }
    }`,
    {},
  )
  if (response.data.issueLabels.nodes.length > 0) {
    return response.data.issueLabels.nodes[0].id
  }
  return null
}

export async function updateIssueStatus(issueId: string, statusName: string): Promise<void> {
  const detail = await getIssueDetail(issueId)
  const teamId = detail.data.issue.team.id
  const stateId = await findStateId(teamId, statusName)
  if (!stateId) {
    throw new Error(`Could not find state "${statusName}" for this team`)
  }
  await linearQueryRaw(UPDATE_ISSUE_STATE_MUTATION, {
    issueId: detail.data.issue.id,
    stateId,
  })
}

export async function addIssueComment(issueId: string, body: string): Promise<void> {
  const detail = await getIssueDetail(issueId)
  await linearQueryRaw(ADD_COMMENT_MUTATION, {
    issueId: detail.data.issue.id,
    body,
  })
}

export async function addIssueLabel(issueId: string, labelName: string): Promise<void> {
  const detail = await getIssueDetail(issueId)
  const labelId = await findOrCreateLabelId(labelName)
  if (!labelId) {
    throw new Error(`Could not find label "${labelName}"`)
  }
  const existingLabelIds = detail.data.issue.labels.nodes.map((l) => l.id)
  await linearQueryRaw(ADD_LABEL_MUTATION, {
    issueId: detail.data.issue.id,
    labelIds: [...existingLabelIds, labelId],
  })
}
