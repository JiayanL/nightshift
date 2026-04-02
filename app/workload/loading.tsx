import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function Loading() {
  return (
    <>
      {/* Header */}
      <div className="mb-8">
        <Skeleton className="h-7 w-32 mb-1" />
        <Skeleton className="h-5 w-72" />
      </div>

      <div className="space-y-6">
        {/* Workload Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-4 rounded" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-1" />
                {i === 3 && <Skeleton className="h-3.5 w-36" />}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Workload Heatmap */}
        <Card>
          <CardHeader>
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-hidden">
              {/* Table header */}
              <div className="flex items-center gap-4 px-4 py-3 border-b border-border">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-3.5 w-14" />
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="h-3.5 w-14" />
                <Skeleton className="h-3.5 w-14" />
                <Skeleton className="h-3.5 w-14" />
                <Skeleton className="h-3.5 w-14" />
              </div>
              {/* Table rows */}
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-4 py-2.5 border-b border-border last:border-b-0">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3.5 w-10" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                  <Skeleton className="h-3.5 w-6" />
                  <Skeleton className="h-3.5 w-6" />
                  <Skeleton className="h-3.5 w-6" />
                  <Skeleton className="h-3.5 w-8" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Priority Breakdown Chart */}
        <Card>
          <CardHeader>
            <Skeleton className="h-4 w-52" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-72 rounded-md" />
          </CardContent>
        </Card>
      </div>
    </>
  )
}
