"use client"

import { useEffect, useState } from "react"
import {
  AlertCircle,
  Banknote,
  CalendarClock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Star,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import type { ApiError } from "@/lib/api/client"
import { cancelBooking, fetchMyBookings, submitBookingReview } from "@/lib/api/bookings"
import {
  bookingStatuses,
  type Booking,
  type BookingPaymentStatus,
  type BookingStatus,
} from "@/lib/api/types"
import { formatServicePrice } from "@/lib/service-details"
import {
  bookingStatusLabels,
  bookingStatusStyles,
  countBookingStatuses,
  formatBookingDate,
  formatPreferredDate,
} from "@/lib/technician-display"
import { cn } from "@/lib/utils"

type StatusFilter = BookingStatus | "all"

const paymentStatusLabels: Record<BookingPaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
}

const paymentStatusStyles: Record<BookingPaymentStatus, string> = {
  unpaid: "border-amber-200 bg-amber-50 text-amber-700",
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
}

function BookingsSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-64 rounded-2xl" />
      ))}
    </div>
  )
}

export function CustomerBookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [filter, setFilter] = useState<StatusFilter>("all")
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState("")
  const [reviewError, setReviewError] = useState<string | null>(null)
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  useEffect(() => {
    let cancelled = false

    fetchMyBookings().then((result) => {
      if (cancelled) return

      if (!result.ok) {
        setError(result.error)
        setIsLoading(false)
        return
      }

      setBookings(result.data)
      setIsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function reload() {
    setIsLoading(true)
    setError(null)
    setReloadKey((current) => current + 1)
  }

  const counts = countBookingStatuses(bookings)
  const filteredBookings =
    filter === "all" ? bookings : bookings.filter((booking) => booking.status === filter)

  function openCancel(booking: Booking) {
    setActionError(null)
    setCancelTarget(booking)
  }

  async function handleCancel() {
    if (!cancelTarget) return

    setIsCancelling(true)
    setActionError(null)

    try {
      const result = await cancelBooking(cancelTarget.id)

      if (!result.ok) {
        setActionError(result.error.message)
        toast.error("Booking could not be cancelled", {
          description: result.error.message,
        })
        return
      }

      toast.success("Booking cancelled", {
        description: `${result.data.serviceTitle} was cancelled successfully.`,
      })
      setCancelTarget(null)
      reload()
    } finally {
      setIsCancelling(false)
    }
  }

  function openReview(booking: Booking) {
    setReviewError(null)
    setReviewRating(5)
    setReviewText("")
    setReviewTarget(booking)
  }

  async function handleReviewSubmit() {
    if (!reviewTarget) return

    const text = reviewText.trim()
    if (text.length < 3) {
      setReviewError("Please write a review with at least 3 characters.")
      return
    }

    setIsSubmittingReview(true)
    setReviewError(null)

    try {
      const result = await submitBookingReview(reviewTarget.id, {
        rating: reviewRating,
        review: text,
      })

      if (!result.ok) {
        setReviewError(result.error.message)
        toast.error("Review could not be submitted", {
          description: result.error.message,
        })
        return
      }

      toast.success("Review submitted", {
        description: "Your review is pending admin approval.",
      })
      setReviewTarget(null)
      reload()
    } finally {
      setIsSubmittingReview(false)
    }
  }

  if (isLoading) {
    return <BookingsSkeleton />
  }

  if (error) {
    return (
      <ApiStatePanel
        tone={error.code === "API_URL_MISSING" ? "unavailable" : "error"}
        title="Your bookings are unavailable"
        description={error.message}
        action={<RetryButton onRetry={reload} />}
      />
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-foreground">My bookings</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Showing {filteredBookings.length} of {bookings.length} booking
            {bookings.length === 1 ? "" : "s"}.
          </p>
        </div>

        <label className="block w-full sm:w-64">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Filter by status
          </span>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as StatusFilter)}
            className="mt-2 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All bookings ({bookings.length})</option>
            {bookingStatuses.map((status) => (
              <option key={status} value={status}>
                {bookingStatusLabels[status]} ({counts[status]})
              </option>
            ))}
          </select>
        </label>
      </div>

      {bookings.length === 0 ? (
        <ApiStatePanel
          tone="empty"
          title="No bookings yet"
          description="When you request a repair service, your bookings and their status will appear here."
        />
      ) : filteredBookings.length === 0 ? (
        <ApiStatePanel
          tone="empty"
          title="No bookings match this filter"
          description="Choose another status to see more of your bookings."
          action={
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-full px-4 text-sm"
              onClick={() => setFilter("all")}
            >
              Show all bookings
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <article
              key={booking.id}
              className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    {booking.serviceTitle}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {booking.category} · Requested {formatBookingDate(booking.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn(bookingStatusStyles[booking.status])}
                  >
                    {bookingStatusLabels[booking.status]}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={cn(paymentStatusStyles[booking.paymentStatus])}
                  >
                    <Wallet className="size-3" />
                    {paymentStatusLabels[booking.paymentStatus]}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                <div className="space-y-4">
                  <div className="rounded-xl border border-border/60 bg-background p-3.5">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      <UserRound className="size-3.5 text-primary" />
                      Technician
                    </p>
                    <p className="mt-1.5 font-semibold text-foreground">
                      {booking.technicianName}
                    </p>
                    {booking.technicianEmail ? (
                      <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <a
                          href={`mailto:${booking.technicianEmail}`}
                          className="inline-flex items-center gap-1.5 hover:text-primary"
                        >
                          <Mail className="size-3.5" />
                          {booking.technicianEmail}
                        </a>
                      </div>
                    ) : null}
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Problem description
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-foreground">
                      {booking.problemDescription}
                    </p>
                  </div>
                </div>

                <dl className="grid h-fit gap-3 rounded-xl border border-border/60 bg-background p-3.5 text-sm">
                  <div>
                    <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <CalendarClock className="size-3.5 text-primary" />
                      Preferred date
                    </dt>
                    <dd className="mt-1 font-semibold text-foreground">
                      {formatPreferredDate(booking.preferredDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <MapPin className="size-3.5 text-primary" />
                      Service address
                    </dt>
                    <dd className="mt-1 font-semibold leading-6 text-foreground">
                      {booking.address}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Phone className="size-3.5 text-primary" />
                      Contact phone
                    </dt>
                    <dd className="mt-1 font-semibold text-foreground">
                      {booking.customerPhone}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Banknote className="size-3.5 text-primary" />
                      Base price
                    </dt>
                    <dd className="font-semibold text-foreground">
                      {formatServicePrice(booking.basePrice)}
                    </dd>
                  </div>
                  {typeof booking.finalAmount === "number" ? (
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">Final amount</dt>
                      <dd className="font-semibold text-foreground">
                        {formatServicePrice(booking.finalAmount)}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                {booking.status === "requested" ? (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="h-9 rounded-full"
                    onClick={() => openCancel(booking)}
                  >
                    <XCircle className="size-3.5" />
                    Cancel booking
                  </Button>
                ) : booking.status === "completed" && !booking.review ? (
                  <Button
                    type="button"
                    size="sm"
                    className="h-9 rounded-full"
                    onClick={() => openReview(booking)}
                  >
                    <Star className="size-3.5" />
                    Leave a review
                  </Button>
                ) : booking.review ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className={cn(
                        booking.review.status === "approved" &&
                          "border-emerald-200 bg-emerald-50 text-emerald-700",
                        booking.review.status === "pending" &&
                          "border-amber-200 bg-amber-50 text-amber-700",
                        booking.review.status === "rejected" &&
                          "border-red-200 bg-red-50 text-red-700"
                      )}
                    >
                      Review {booking.review.status}
                    </Badge>
                    <p className="text-sm text-muted-foreground">
                      {booking.review.status === "approved"
                        ? "Your review is published on the homepage."
                        : booking.review.status === "pending"
                          ? "Your review is waiting for admin approval."
                          : "This review was not approved."}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {booking.status === "cancelled"
                      ? "This booking was cancelled."
                      : "This booking can no longer be cancelled. Contact the technician for changes."}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isCancelling) {
            setCancelTarget(null)
            setActionError(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">Cancel this booking?</DialogTitle>
            <DialogDescription>
              {cancelTarget
                ? `Your request for ${cancelTarget.serviceTitle} will be cancelled and the technician will be notified. This cannot be undone.`
                : "This booking will be cancelled."}
            </DialogDescription>
          </DialogHeader>

          {actionError ? (
            <div
              role="alert"
              className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {actionError}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isCancelling}
              onClick={() => {
                setCancelTarget(null)
                setActionError(null)
              }}
            >
              Keep booking
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isCancelling}
              onClick={handleCancel}
            >
              {isCancelling ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <XCircle className="size-4" />
              )}
              {isCancelling ? "Cancelling..." : "Cancel booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={reviewTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isSubmittingReview) {
            setReviewTarget(null)
            setReviewError(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">Leave a review</DialogTitle>
            <DialogDescription>
              {reviewTarget
                ? `Share your experience for ${reviewTarget.serviceTitle}. Reviews are published after admin approval.`
                : "Share your experience for this completed booking."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="review-rating">Rating</Label>
              <div className="flex items-center gap-1" aria-label="Select a rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    id={value === 1 ? "review-rating" : undefined}
                    type="button"
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    aria-pressed={reviewRating === value}
                    onClick={() => setReviewRating(value)}
                    className="rounded-md p-1 outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    <Star
                      className={cn(
                        "size-6 transition-colors",
                        value <= reviewRating
                          ? "fill-primary text-primary"
                          : "fill-muted text-muted-foreground/40"
                      )}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm text-muted-foreground">{reviewRating} / 5</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="review-text">Review</Label>
              <Textarea
                id="review-text"
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                placeholder="Tell us how the repair service went..."
                maxLength={1000}
                className="min-h-28"
              />
              <p className="text-xs text-muted-foreground">{reviewText.trim().length}/1000</p>
            </div>

            {reviewError ? (
              <div
                role="alert"
                className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {reviewError}
              </div>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmittingReview}
              onClick={() => {
                setReviewTarget(null)
                setReviewError(null)
              }}
            >
              Cancel
            </Button>
            <Button type="button" disabled={isSubmittingReview} onClick={handleReviewSubmit}>
              {isSubmittingReview ? <Loader2 className="size-4 animate-spin" /> : <Star className="size-4" />}
              {isSubmittingReview ? "Submitting..." : "Submit review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
