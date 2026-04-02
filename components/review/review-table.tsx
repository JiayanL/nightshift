"use client"

import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type SortingState,
  type ColumnDef,
  type ExpandedState,
  getExpandedRowModel,
} from "@tanstack/react-table"
import { useState } from "react"
import type { ReviewItem } from "@/lib/types"
import { StatusBadge } from "@/components/issues/status-badge"
import { PriorityIcon } from "@/components/issues/priority-icon"
import { ReasonBadge } from "./reason-badge"
import { ReviewActions } from "./review-actions"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronRight as ChevronExpand,
  ExternalLink,
  Lightbulb,
  X,
} from "lucide-react"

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

const columns: ColumnDef<ReviewItem>[] = [
  {
    id: "expander",
    header: () => null,
    cell: ({ row }) => (
      <button
        onClick={row.getToggleExpandedHandler()}
        className="p-0.5 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
      >
        <ChevronExpand
          className={`h-3.5 w-3.5 transition-transform ${row.getIsExpanded() ? "rotate-90" : ""}`}
        />
      </button>
    ),
    size: 28,
  },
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
      <div className="max-w-[280px]">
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
    accessorKey: "reason",
    header: "Reason",
    cell: ({ row }) => <ReasonBadge reason={row.original.reason} />,
    filterFn: (row, _id, value: string) => {
      return row.original.reason === value
    },
  },
  {
    accessorFn: (row) => row.issue.status,
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.issue.status} />,
  },
  {
    accessorFn: (row) => row.issue.priority.value,
    id: "priority",
    header: "Priority",
    cell: ({ row }) => <PriorityIcon value={row.original.issue.priority.value} />,
    sortingFn: (rowA, rowB) =>
      rowA.original.issue.priority.value - rowB.original.issue.priority.value,
  },
  {
    accessorFn: (row) => row.issue.assignee,
    id: "assignee",
    header: "Assignee",
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground truncate max-w-[100px] block">
        {row.original.issue.assignee ?? "-"}
      </span>
    ),
  },
  {
    accessorKey: "flaggedAt",
    header: "Flagged",
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground">
        {relativeTime(row.original.flaggedAt)}
      </span>
    ),
  },
]

const reasons = [
  { label: "Missing Context", value: "missing_context" },
  { label: "Ambiguous Scope", value: "ambiguous_scope" },
  { label: "Conflicting Signals", value: "conflicting_signals" },
  { label: "Low Confidence", value: "low_confidence" },
  { label: "Flagged", value: "manual_flag" },
]

interface ReviewTableProps {
  items: ReviewItem[]
}

export function ReviewTable({ items }: ReviewTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [expanded, setExpanded] = useState<ExpandedState>({})
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(new Set())

  const visibleItems = items.filter((item) => !resolvedIds.has(item.issue.id))

  const table = useReactTable({
    data: visibleItems,
    columns,
    state: {
      sorting,
      globalFilter,
      expanded,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onExpandedChange: setExpanded,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    globalFilterFn: (row, _columnId, filterValue: string) => {
      const search = filterValue.toLowerCase()
      const item = row.original
      return (
        item.issue.id.toLowerCase().includes(search) ||
        item.issue.title.toLowerCase().includes(search) ||
        item.reasonDetail.toLowerCase().includes(search) ||
        item.issue.labels.some((l) => l.toLowerCase().includes(search))
      )
    },
    initialState: {
      pagination: { pageSize: 20 },
    },
  })

  function handleAction(issueId: string) {
    setResolvedIds((prev) => new Set(prev).add(issueId))
  }

  const isFiltered = Boolean(globalFilter || table.getColumn("reason")?.getFilterValue())

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder="Search flagged issues..."
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="h-8 w-56 text-[13px] bg-card border-border placeholder:text-muted-foreground/50"
        />
        <Select
          value={(table.getColumn("reason")?.getFilterValue() as string) ?? "all"}
          onValueChange={(value) => {
            if (value === "all") {
              table.getColumn("reason")?.setFilterValue(undefined)
            } else {
              table.getColumn("reason")?.setFilterValue(value)
            }
          }}
        >
          <SelectTrigger className="h-8 w-44 text-[13px] bg-card border-border">
            <SelectValue placeholder="Reason" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Reasons</SelectItem>
            {reasons.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setGlobalFilter("")
              table.getColumn("reason")?.setFilterValue(undefined)
            }}
            className="h-8 px-2 text-[13px] text-muted-foreground"
          >
            <X className="mr-1 h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border bg-card shadow-[0_1px_4px_rgba(0,0,0,0.08)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.25)] overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="hover:bg-transparent border-border bg-card"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <button
                        className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {header.column.getIsSorted() === "asc" ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : header.column.getIsSorted() === "desc" ? (
                          <ChevronDown className="h-3 w-3" />
                        ) : (
                          <ChevronUp className="h-3 w-3 opacity-0 group-hover:opacity-30" />
                        )}
                      </button>
                    ) : (
                      flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <>
                  <TableRow
                    key={row.id}
                    className="h-9 hover:bg-muted/50 border-border transition-colors cursor-pointer"
                    onClick={row.getToggleExpandedHandler()}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  {row.getIsExpanded() && (
                    <TableRow
                      key={`${row.id}-expanded`}
                      className="bg-muted/30 border-border hover:bg-muted/30"
                    >
                      <TableCell colSpan={columns.length} className="py-3 px-4">
                        <div className="pl-8 space-y-2.5">
                          <p className="text-[13px] text-muted-foreground">
                            {row.original.reasonDetail}
                          </p>
                          <div className="flex items-start gap-1.5">
                            <Lightbulb className="h-3.5 w-3.5 text-yellow-500 shrink-0 mt-0.5" />
                            <p className="text-[13px] text-foreground/80">
                              {row.original.suggestedAction}
                            </p>
                          </div>
                          <div className="pt-1">
                            <ReviewActions
                              issueId={row.original.issue.id}
                              onAction={handleAction}
                            />
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground text-[13px]"
                >
                  No issues flagged for review.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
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
