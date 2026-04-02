import { fetchReviewItems } from "@/lib/linear"
import { Header } from "@/components/layout/header"
import { ReviewSummary } from "@/components/review/review-summary"
import { ReviewTable } from "@/components/review/review-table"

export const dynamic = "force-dynamic"

export default async function ReviewPage() {
  const stats = await fetchReviewItems()

  return (
    <>
      <Header
        title="Review"
        description="Issues flagged for human review"
      />
      <div className="space-y-6">
        <ReviewSummary stats={stats} />
        <ReviewTable items={stats.items} />
      </div>
    </>
  )
}
