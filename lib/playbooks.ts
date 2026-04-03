import type { Playbook } from "./types"

export const playbooks: Playbook[] = [
  {
    id: "playbook-1f211e73a6ff4c519454ed84f00a4522",
    title: "Daily Issue Triage",
    macro: "!daily_triage",
    description:
      "Triage Backlog issues: score complexity and confidence, update existing Linear tickets to Triaged, and post a report to Slack.",
    icon: "clipboard-list",
  },
  {
    id: "playbook-3f3f29cb31cf4e9b906a5980f0e22273",
    title: "Resolve GitHub Issue",
    macro: "!resolve_issue",
    description:
      "Resolve a single GitHub issue end-to-end: reproduce, fix, test, and open a PR.",
    icon: "wrench",
    promptPlaceholder: "e.g. Resolve GitHub issue #42",
  },
  {
    id: "playbook-e6f5332bc6ef4b9cb6f2296f5f0f8df7",
    title: "Issue Resolution Coordinator",
    macro: "!coordinate_resolution",
    description:
      "Batch-resolve multiple approved issues in parallel via coordinated child sessions.",
    icon: "git-merge",
    promptPlaceholder: "e.g. Resolve #1234, #1256, #1301",
  },
  {
    id: "playbook-e590ca20efc6432c9e5249352bf89d81",
    title: "Weekly Metrics Report",
    macro: "!weekly_metrics",
    description:
      "Produce a weekly health report on velocity, backlog, accuracy, and areas of concern.",
    icon: "bar-chart-3",
  },
  {
    id: "playbook-8e3cad8abf494447bb01b3c3856f5b83",
    title: "Daily Planning",
    macro: "!daily_plan",
    description:
      "Review all triaged tickets and surface the top 10 issues recommended for today's work, scored by impact, ease, urgency, and strategic value.",
    icon: "calendar-check",
    promptPlaceholder: "e.g. Focus on bugs only, skip XL issues",
  },
]
