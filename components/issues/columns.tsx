"use client"

import type { ColumnDef } from "@tanstack/react-table"
import type { LinearIssue } from "@/lib/types"
import { StatusBadge } from "./status-badge"
import { PriorityIcon } from "./priority-icon"
import { Badge } from "@/components/ui/badge"
import { ExternalLink } from "lucide-react"

export const columns: ColumnDef<LinearIssue>[] = [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground">
        {row.getValue("id")}
      </span>
    ),
    size: 100,
  },
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <div className="max-w-md">
        <a
          href={row.original.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 font-medium hover:underline"
        >
          <span className="line-clamp-1">{row.getValue("title")}</span>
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
      if (labels.length === 0) return <span className="text-muted-foreground">-</span>
      return (
        <div className="flex flex-wrap gap-1">
          {labels.slice(0, 3).map((label) => (
            <Badge key={label} variant="secondary" className="text-xs">
              {label}
            </Badge>
          ))}
          {labels.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{labels.length - 3}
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
      <span className="text-sm text-muted-foreground">
        {row.getValue("team")}
      </span>
    ),
  },
  {
    accessorKey: "updatedAt",
    header: "Updated",
    cell: ({ row }) => {
      const date = new Date(row.getValue("updatedAt"))
      return (
        <span className="text-sm text-muted-foreground">
          {date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      )
    },
  },
]
