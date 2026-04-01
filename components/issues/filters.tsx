"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { X } from "lucide-react"
import type { Table } from "@tanstack/react-table"
import type { LinearIssue } from "@/lib/types"

const statuses = [
  "Backlog",
  "Triaged",
  "Approved",
  "Todo",
  "In Progress",
  "PR Created",
  "In Review",
  "Merged",
  "Done",
  "Rejected",
  "Canceled",
  "Duplicate",
]

const priorities = [
  { label: "Urgent", value: "1" },
  { label: "High", value: "2" },
  { label: "Medium", value: "3" },
  { label: "Low", value: "4" },
  { label: "None", value: "0" },
]

interface FiltersProps {
  table: Table<LinearIssue>
}

export function Filters({ table }: FiltersProps) {
  const isFiltered =
    table.getState().columnFilters.length > 0 ||
    table.getState().globalFilter

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        placeholder="Search issues..."
        value={table.getState().globalFilter ?? ""}
        onChange={(e) => table.setGlobalFilter(e.target.value)}
        className="h-8 w-56 text-[13px] bg-card border-border placeholder:text-muted-foreground/50"
      />
      <Select
        value={
          (table.getColumn("status")?.getFilterValue() as string[] | undefined)?.[0] ?? "all"
        }
        onValueChange={(value) => {
          if (value === "all") {
            table.getColumn("status")?.setFilterValue(undefined)
          } else {
            table.getColumn("status")?.setFilterValue([value])
          }
        }}
      >
        <SelectTrigger className="h-8 w-36 text-[13px] bg-card border-border">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          {statuses.map((status) => (
            <SelectItem key={status} value={status}>
              {status}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={
          (table.getColumn("priority")?.getFilterValue() as string[] | undefined)?.[0] ?? "all"
        }
        onValueChange={(value) => {
          if (value === "all") {
            table.getColumn("priority")?.setFilterValue(undefined)
          } else {
            table.getColumn("priority")?.setFilterValue([value])
          }
        }}
      >
        <SelectTrigger className="h-8 w-36 text-[13px] bg-card border-border">
          <SelectValue placeholder="Priority" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Priorities</SelectItem>
          {priorities.map((p) => (
            <SelectItem key={p.value} value={p.value}>
              {p.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isFiltered && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            table.resetColumnFilters()
            table.setGlobalFilter("")
          }}
          className="h-8 px-2 text-[13px] text-muted-foreground"
        >
          <X className="mr-1 h-4 w-4" />
          Clear
        </Button>
      )}
    </div>
  )
}
