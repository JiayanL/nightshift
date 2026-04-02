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
import type { IssueStateHistory } from "@/lib/types"
import { PROCESS_STATES } from "@/lib/types"

interface ProcessMiningTableProps {
  issues: IssueStateHistory[]
}

export function ProcessMiningTable({ issues }: ProcessMiningTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])

  const columns = useMemo<ColumnDef<IssueStateHistory>[]>(
    () => [
      {
        accessorKey: "issueId",
        header: "ID",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.issueId}
          </span>
        ),
        size: 100,
      },
      {
        accessorKey: "issueTitle",
        header: "Title",
        cell: ({ row }) => (
          <a
            href={row.original.issueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-1 text-sm hover:underline"
          >
            <span className="truncate max-w-[200px]">
              {row.original.issueTitle}
            </span>
            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 shrink-0" />
          </a>
        ),
      },
      {
        accessorKey: "currentState",
        header: "Current",
        cell: ({ row }) => (
          <span className="text-xs font-medium">{row.original.currentState}</span>
        ),
        size: 100,
      },
      ...PROCESS_STATES.map(
        (state): ColumnDef<IssueStateHistory> => ({
          id: `state_${state}`,
          header: state,
          accessorFn: (row) => row.timeInState[state] ?? 0,
          cell: ({ row }) => {
            const days = row.original.timeInState[state] ?? 0
            if (days === 0) {
              return <span className="text-xs text-muted-foreground/40">—</span>
            }
            return (
              <span
                className={
                  days > 14
                    ? "text-red-500 font-medium text-xs font-mono"
                    : days > 7
                      ? "text-orange-500 font-medium text-xs font-mono"
                      : "text-xs font-mono text-muted-foreground"
                }
              >
                {days}d
              </span>
            )
          },
          size: 80,
        }),
      ),
    ],
    [],
  )

  const table = useReactTable({
    data: issues,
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
          Per-Issue Time in State ({issues.length} issues)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className="cursor-pointer select-none text-xs whitespace-nowrap"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{ asc: " ↑", desc: " ↓" }[
                        header.column.getIsSorted() as string
                      ] ?? ""}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No issues with state transitions found.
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
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount()}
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
