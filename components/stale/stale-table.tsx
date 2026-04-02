"use client"

import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type SortingState,
  type ColumnDef,
} from "@tanstack/react-table"
import { useState } from "react"
import type { StaleIssue } from "@/lib/types"
import { StatusBadge } from "@/components/issues/status-badge"
import { PriorityIcon } from "@/components/issues/priority-icon"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react"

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

function stuckColor(staleDays: number, threshold: number): string {
  const ratio = staleDays / threshold
  if (ratio >= 2) return "text-red-500"
  if (ratio >= 1.5) return "text-orange-500"
  return "text-yellow-500"
}

const columns: ColumnDef<StaleIssue>[] = [
  {
    accessorFn: (row) => row.issue.id,
    id: "id",
    header: "ID",
    cell: ({ row }) => (
      <span className="font-mono text-[11px] text-muted-foreground whitespace-nowrap">
        {row.original.issue.id}
      </span>
    ),
    size: 90,
  },
  {
    accessorFn: (row) => row.issue.title,
    id: "title",
    header: "Title",
    cell: ({ row }) => (
      <div className="max-w-[300px]">
        <a
          href={row.original.issue.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 text-[13px] font-medium hover:underline"
        >
          <span className="truncate">{row.original.issue.title}</span>
          <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
        </a>
      </div>
    ),
  },
  {
    accessorFn: (row) => row.issue.status,
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.issue.status} />,
  },
  {
    accessorKey: "staleDays",
    header: "Stuck For",
    cell: ({ row }) => (
      <span
        className={`text-[13px] font-medium ${stuckColor(row.original.staleDays, row.original.threshold)}`}
      >
        {row.original.staleDays}d
      </span>
    ),
  },
  {
    accessorKey: "threshold",
    header: "Threshold",
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground">{row.original.threshold}d</span>
    ),
  },
  {
    accessorFn: (row) => row.issue.priority.value,
    id: "priority",
    header: "Priority",
    cell: ({ row }) => <PriorityIcon value={row.original.issue.priority.value} />,
  },
  {
    accessorFn: (row) => row.issue.assignee,
    id: "assignee",
    header: "Assignee",
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground truncate max-w-[120px] block">
        {row.original.issue.assignee ?? "-"}
      </span>
    ),
  },
  {
    accessorFn: (row) => row.issue.createdAt,
    id: "createdAt",
    header: "Created",
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground">
        {new Date(row.original.issue.createdAt).toLocaleDateString()}
      </span>
    ),
  },
  {
    accessorFn: (row) => row.issue.updatedAt,
    id: "updatedAt",
    header: "Updated",
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground">
        {relativeTime(row.original.issue.updatedAt)}
      </span>
    ),
  },
]

interface StaleTableProps {
  staleIssues: StaleIssue[]
}

export function StaleTable({ staleIssues }: StaleTableProps) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "staleDays", desc: true },
  ])

  const table = useReactTable({
    data: staleIssues,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 20 },
    },
  })

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-card shadow-[0_1px_4px_rgba(0,0,0,0.08)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.25)] overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent border-border bg-card">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <button
                        className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && (
                          header.column.getIsSorted() === "asc" ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : header.column.getIsSorted() === "desc" ? (
                            <ChevronDown className="h-3 w-3" />
                          ) : (
                            <ChevronUp className="h-3 w-3 opacity-0 group-hover:opacity-30" />
                          )
                        )}
                      </button>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="h-9 hover:bg-muted/50 border-border transition-colors">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground text-[13px]"
                >
                  No stale issues found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {table.getPageCount() > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-[13px] text-muted-foreground">
            {(() => {
              const total = table.getFilteredRowModel().rows.length
              const pageIndex = table.getState().pagination.pageIndex
              const pageSize = table.getState().pagination.pageSize
              const start = pageIndex * pageSize + 1
              const end = Math.min((pageIndex + 1) * pageSize, total)
              return `${start}\u2013${end} of ${total}`
            })()}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
