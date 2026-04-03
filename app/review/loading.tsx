import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function Loading() {
  return (
    <>
      {/* Header */}
      <div className="mb-8">
        <Skeleton className="h-7 w-28 mb-1" />
        <Skeleton className="h-5 w-64" />
      </div>

      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3.5 w-3.5 rounded" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-8 w-44" />
        </div>

        {/* Table */}
        <div className="rounded-lg border border-border bg-card shadow-[0_1px_4px_rgba(0,0,0,0.08)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.25)] overflow-hidden">
          {/* Table header */}
          <div className="flex items-center gap-4 px-4 py-3 border-b border-border">
            <Skeleton className="h-3.5 w-6" />
            <Skeleton className="h-3.5 w-12" />
            <Skeleton className="h-3.5 w-24 flex-1" />
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3.5 w-16" />
          </div>
          {/* Table rows */}
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 px-4 py-2.5 border-b border-border last:border-b-0"
            >
              <Skeleton className="h-3.5 w-4" />
              <Skeleton className="h-3.5 w-12" />
              <Skeleton className="h-3.5 flex-1" />
              <Skeleton className="h-5 w-28 rounded-md" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-3.5 w-16" />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
