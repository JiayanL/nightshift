"use client"

import { useState, useMemo } from "react"
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type SortingState,
  type ColumnDef,
} from "@tanstack/react-table"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ExternalLink } from "lucide-react"
import type { CycleTimeEntry } from "@/lib/types"

interface CompletedTableProps {
  completedIssues: CycleTimeEntry[]
}

export function CompletedTable({ completedIssues }: CompletedTableProps) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "totalDays", desc: false },
  ])

  const columns = useMemo<ColumnDef<CycleTimeEntry>[]>(() => [
    {
      accessorFn: (row) => row.issue.id,
      id: "id",
      header: "ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.issue.id}
        </span>
      ),
      size: 100,
    },
    {
      accessorFn: (row) => row.issue.title,
      id: "title",
      header: "Title",
      cell: ({ row }) => (
        <a
          href={row.original.issue.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-1 text-sm hover:underline"
        >
          <span className="truncate max-w-[300px]">
            {row.original.issue.title}
          </span>
          <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 shrink-0" />
        </a>
      ),
    },
    {
      accessorKey: "totalDays",
      header: "Cycle Time",
      cell: ({ row }) => {
        const days = row.original.totalDays
        return (
          <span
            className={
              days > 14
                ? "text-red-500 font-medium"
                : days > 7
                  ? "text-orange-500 font-medium"
                  : "text-muted-foreground"
            }
          >
            {days}d
          </span>
        )
      },
      size: 100,
    },
    {
      accessorFn: (row) => row.issue.priority.name,
      id: "priority",
      header: "Priority",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.issue.priority.name}
        </span>
      ),
      size: 100,
    },
    {
      accessorFn: (row) => row.issue.assignee ?? "Unassigned",
      id: "assignee",
      header: "Assignee",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.issue.assignee ?? "Unassigned"}
        </span>
      ),
      size: 120,
    },
    {
      accessorFn: (row) => row.issue.createdAt,
      id: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {new Date(row.original.issue.createdAt).toLocaleDateString()}
        </span>
      ),
      size: 100,
    },
  ], [])

  const table = useReactTable({
    data: completedIssues,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[13px] font-medium text-muted-foreground">
          Completed Issues ({completedIssues.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className="cursor-pointer select-none text-xs"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{ asc: " ↑", desc: " ↓" }[header.column.getIsSorted() as string] ?? ""}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                    No completed issues found.
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {table.getPageCount() > 1 && (
          <div className="flex items-center justify-between pt-4">
            <p className="text-xs text-muted-foreground">
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
