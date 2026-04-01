import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserX, ListTodo, AlertTriangle } from "lucide-react"
import type { WorkloadStats } from "@/lib/types"

interface WorkloadSummaryProps {
  stats: WorkloadStats
}

export function WorkloadSummary({ stats }: WorkloadSummaryProps) {
  const overloaded = stats.assignees.filter((a) => a.capacityLevel === "red").length

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-[13px] font-medium text-muted-foreground">
            Team Members
          </CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{stats.assignees.length}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-[13px] font-medium text-muted-foreground">
            Active Issues
          </CardTitle>
          <ListTodo className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{stats.totalActive}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-[13px] font-medium text-muted-foreground">
            Unassigned
          </CardTitle>
          <UserX className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{stats.unassignedCount}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-[13px] font-medium text-muted-foreground">
            Overloaded
          </CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold text-red-500">{overloaded}</div>
          <p className="text-xs text-muted-foreground">members at red capacity</p>
        </CardContent>
      </Card>
    </div>
  )
}
