"use client"

import type { ColumnDef } from "@tanstack/react-table"
import type { LinearIssue } from "@/lib/types"
import { StatusBadge } from "./status-badge"
import { PriorityIcon } from "./priority-icon"
import { Badge } from "@/components/ui/badge"
import { ExternalLink } from "lucide-react"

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

export const columns: ColumnDef<LinearIssue>[] = [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ row }) => (
      <span className="font-mono text-[11px] text-muted-foreground whitespace-nowrap">
        {row.getValue("id")}
      </span>
    ),
    size: 90,
  },
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <div className="max-w-[400px]">
        <a
          href={row.original.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 text-[13px] font-medium hover:underline"
        >
          <span className="truncate">{row.getValue("title")}</span>
          <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
        </a>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.getValue("status")} />,
    filterFn: (row, id, value: string[]) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => {
      const priority = row.original.priority
      return <PriorityIcon value={priority.value} />
    },
    sortingFn: (rowA, rowB) => {
      return rowA.original.priority.value - rowB.original.priority.value
    },
    filterFn: (row, _id, value: string[]) => {
      return value.includes(String(row.original.priority.value))
    },
  },
  {
    accessorKey: "labels",
    header: "Labels",
    cell: ({ row }) => {
      const labels = row.getValue("labels") as string[]
      if (labels.length === 0) return <span className="text-muted-foreground text-[13px]">-</span>
      return (
        <div className="flex flex-nowrap gap-1 max-w-[200px] overflow-hidden">
          {labels.slice(0, 2).map((label) => (
            <Badge key={label} variant="secondary" className="text-[11px] px-1.5 py-0 h-5 font-normal truncate max-w-[90px]">
              {label}
            </Badge>
          ))}
          {labels.length > 2 && (
            <Badge variant="secondary" className="text-[11px] px-1.5 py-0 h-5 font-normal shrink-0">
              +{labels.length - 2}
            </Badge>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: "team",
    header: "Team",
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground truncate max-w-[120px] block">
        {row.getValue("team")}
      </span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground">
        {new Date(row.getValue("createdAt") as string).toLocaleDateString()}
      </span>
    ),
  },
  {
    accessorKey: "updatedAt",
    header: "Updated",
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground">
        {relativeTime(row.getValue("updatedAt"))}
      </span>
    ),
  },
]
