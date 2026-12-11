"use client"

import { useEffect, useState } from "react"
import { AlertCircle, Check, Loader2, Star, X } from "lucide-react"
import { toast } from "sonner"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api/client"
import { approveAdminReview, fetchAdminReviews, rejectAdminReview } from "@/lib/api/admin"
import type { AdminReview, ReviewStatus } from "@/lib/api/types"
import { formatBookingDate } from "@/lib/technician-display"
import { cn } from "@/lib/utils"

type StatusFilter = ReviewStatus | "all"

const statusStyles: Record<ReviewStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
}

function ReviewsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-40 rounded-2xl" />
      ))}
    </div>
  )
}

function Stars({ rating }: { rating: number }) {
  const safe = Math.max(0, Math.min(5, Math.round(rating)))
  return (
    <div className="flex items-center gap-0.5" aria-label={`${safe} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={cn("size-4", index < safe ? "fill-primary text-primary" : "fill-muted text-muted")}
        />
      ))}
    </div>
  )
}

export function AdminReviews() {
  const [reviews, setReviews] = useState<AdminReview[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [filter, setFilter] = useState<StatusFilter>("pending")
  const [actionId, setActionId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    fetchAdminReviews(filter === "all" ? {} : { status: filter }).then((result) => {
      if (cancelled) return
      if (!result.ok) {
        setError(result.error)
        setIsLoading(false)
        return
      }
      setReviews(result.data)
      setIsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [filter, reloadKey])

  function reload() {
    setIsLoading(true)
    setError(null)
    setReloadKey((current) => current + 1)
  }

  async function handleAction(review: AdminReview, action: "approve" | "reject") {
    setActionId(review.id)
    setActionError(null)
    const result = action === "approve" ? await approveAdminReview(review.id) : await rejectAdminReview(review.id)
    setActionId(null)

    if (!result.ok) {
      setActionError(result.error.message)
      toast.error(`Review could not be ${action}d`, { description: result.error.message })
      return
    }

    toast.success(`Review ${action}d`, {
      description: `${review.customerName}'s review is now ${result.data.status}.`,
    })
    reload()
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-foreground">Customer reviews</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Only approved reviews appear on the homepage. Approving or rejecting is final for that status change but can be updated later.
          </p>
        </div>
        <label className="block w-full sm:w-56">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Status</span>
          <select
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value as StatusFilter)
              setIsLoading(true)
              setError(null)
            }}
            className="mt-2 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All reviews</option>
          </select>
        </label>
      </div>

      {actionError ? (
        <div role="alert" className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {actionError}
        </div>
      ) : null}

      {isLoading ? (
        <ReviewsSkeleton />
      ) : error ? (
        <ApiStatePanel
          tone={error.code === "API_URL_MISSING" ? "unavailable" : "error"}
          title="Reviews unavailable"
          description={error.message}
          action={<RetryButton onRetry={reload} />}
        />
      ) : reviews.length === 0 ? (
        <ApiStatePanel
          tone="empty"
          title="No reviews found"
          description={filter === "pending" ? "There are no reviews waiting for approval." : "No reviews match this filter."}
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const busy = actionId === review.id
            return (
              <article key={review.id} className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-heading text-lg font-bold text-foreground">{review.customerName}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {review.serviceTitle} · {review.category} · Submitted {formatBookingDate(review.submittedAt ?? review.createdAt ?? undefined)}
                    </p>
                  </div>
                  <Badge variant="outline" className={cn(statusStyles[review.status])}>
                    {review.status}
                  </Badge>
                </div>

                <div className="mt-3">
                  <Stars rating={review.rating} />
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-foreground">{review.review}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                  {review.status !== "approved" ? (
                    <Button type="button" size="sm" className="h-9 rounded-full" disabled={busy} onClick={() => handleAction(review, "approve")}>
                      {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                      Approve
                    </Button>
                  ) : null}
                  {review.status !== "rejected" ? (
                    <Button type="button" variant="outline" size="sm" className="h-9 rounded-full" disabled={busy} onClick={() => handleAction(review, "reject")}>
                      {busy ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
                      Reject
                    </Button>
                  ) : null}
                  {review.status === "approved" ? (
                    <p className="text-sm text-muted-foreground">This review is visible on the public homepage.</p>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
