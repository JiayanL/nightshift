import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function Loading() {
  return (
    <>
      {/* Header */}
      <div className="mb-8">
        <Skeleton className="h-7 w-28 mb-1" />
        <Skeleton className="h-5 w-80" />
      </div>

      <div className="space-y-6">
        {/* Velocity Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-4 rounded" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-1" />
                {i >= 2 && <Skeleton className="h-3.5 w-32" />}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Throughput Chart */}
          <Card>
            <CardHeader>
              <Skeleton className="h-4 w-52" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-72 rounded-md" />
            </CardContent>
          </Card>

          {/* Cycle Distribution Chart */}
          <Card>
            <CardHeader>
              <Skeleton className="h-4 w-44" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-72 rounded-md" />
            </CardContent>
          </Card>
        </div>

        {/* Completed Table */}
        <Card>
          <CardHeader>
            <Skeleton className="h-4 w-40" />
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              {/* Table header */}
              <div className="flex items-center gap-4 px-4 py-3 border-b border-border">
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="h-3.5 w-24 flex-1" />
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="h-3.5 w-20" />
              </div>
              {/* Table rows */}
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-4 py-2.5 border-b border-border last:border-b-0">
                  <Skeleton className="h-3.5 w-16" />
                  <Skeleton className="h-3.5 flex-1" />
                  <Skeleton className="h-3.5 w-12" />
                  <Skeleton className="h-3.5 w-16" />
                  <Skeleton className="h-3.5 w-20" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
