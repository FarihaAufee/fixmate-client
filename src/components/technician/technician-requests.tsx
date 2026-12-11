"use client"

import { useEffect, useState } from "react"
import {
  AlertCircle,
  Banknote,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Play,
  UserRound,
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api/client"
import {
  fetchTechnicianBookings,
  updateBookingStatus,
  type BookingActionStatus,
} from "@/lib/api/bookings"
import { bookingStatuses, type Booking, type BookingStatus } from "@/lib/api/types"
import { bdtToUsd, usdToBdt } from "@/lib/currency"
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

type PendingAction = {
  booking: Booking
  nextStatus: BookingActionStatus
  title: string
  description: string
  confirmLabel: string
}

function buildAction(booking: Booking, nextStatus: BookingActionStatus): PendingAction {
  if (nextStatus === "accepted") {
    return {
      booking,
      nextStatus,
      title: "Accept this request?",
      description: `Accept ${booking.customerName}'s request for ${booking.serviceTitle}? The customer will see the booking as accepted.`,
      confirmLabel: "Accept request",
    }
  }

  if (nextStatus === "rejected") {
    return {
      booking,
      nextStatus,
      title: "Reject this request?",
      description: `Reject ${booking.customerName}'s request for ${booking.serviceTitle}? The customer will see the booking as rejected.`,
      confirmLabel: "Reject request",
    }
  }

  if (nextStatus === "in-progress") {
    return {
      booking,
      nextStatus,
      title: "Start this job?",
      description: `Mark the booking for ${booking.serviceTitle} as in progress. The customer will see that work has started.`,
      confirmLabel: "Start job",
    }
  }

  return {
    booking,
    nextStatus,
    title: "Complete this booking?",
    description: `Enter the final amount for ${booking.serviceTitle}. Completing the job requires an amount greater than 0.`,
    confirmLabel: "Complete booking",
  }
}

function RequestsSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-64 rounded-2xl" />
      ))}
    </div>
  )
}

export function TechnicianRequests() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [filter, setFilter] = useState<StatusFilter>("all")
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [finalAmount, setFinalAmount] = useState("")
  const [actionError, setActionError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false

    fetchTechnicianBookings().then((result) => {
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

  function openAction(booking: Booking, nextStatus: BookingActionStatus) {
    setActionError(null)
    setFinalAmount(
      nextStatus === "completed" && booking.basePrice > 0
        ? String(usdToBdt(booking.basePrice))
        : ""
    )
    setPendingAction(buildAction(booking, nextStatus))
  }

  async function handleConfirm() {
    if (!pendingAction) return

    const input = { status: pendingAction.nextStatus } as {
      status: BookingActionStatus
      finalAmount?: number
    }

    if (pendingAction.nextStatus === "completed") {
      const amount = Number(finalAmount)

      if (!finalAmount.trim() || !Number.isFinite(amount) || amount <= 0) {
        setActionError("Enter a final amount greater than 0.")
        return
      }

      input.finalAmount = bdtToUsd(amount)
    }

    setIsSubmitting(true)
    setActionError(null)

    try {
      const result = await updateBookingStatus(pendingAction.booking.id, input)

      if (!result.ok) {
        setActionError(result.error.message)
        toast.error("Booking could not be updated", {
          description: result.error.message,
        })
        return
      }

      toast.success("Booking updated", {
        description: `${result.data.serviceTitle} is now ${bookingStatusLabels[
          result.data.status
        ].toLowerCase()}.`,
      })
      setPendingAction(null)
      reload()
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <RequestsSkeleton />
  }

  if (error) {
    return (
      <ApiStatePanel
        tone={error.code === "API_URL_MISSING" ? "unavailable" : "error"}
        title="Booking requests unavailable"
        description={error.message}
        action={<RetryButton onRetry={reload} />}
      />
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-foreground">Booking queue</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Showing {filteredBookings.length} of {bookings.length} request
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
            <option value="all">All requests ({bookings.length})</option>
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
          title="No booking requests yet"
          description="When a customer requests one of your services, the booking will appear here for review."
        />
      ) : filteredBookings.length === 0 ? (
        <ApiStatePanel
          tone="empty"
          title="No requests match this filter"
          description="Choose another status to see more booking requests."
          action={
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-full px-4 text-sm"
              onClick={() => setFilter("all")}
            >
              Show all requests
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
                    {booking.category} · Created {formatBookingDate(booking.createdAt)}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={cn("shrink-0", bookingStatusStyles[booking.status])}
                >
                  {bookingStatusLabels[booking.status]}
                </Badge>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                <div className="space-y-4">
                  <div className="rounded-xl border border-border/60 bg-background p-3.5">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      <UserRound className="size-3.5 text-primary" />
                      Customer
                    </p>
                    <p className="mt-1.5 font-semibold text-foreground">
                      {booking.customerName}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
                      <a
                        href={`mailto:${booking.customerEmail}`}
                        className="inline-flex items-center gap-1.5 hover:text-primary"
                      >
                        <Mail className="size-3.5" />
                        {booking.customerEmail}
                      </a>
                      <a
                        href={`tel:${booking.customerPhone}`}
                        className="inline-flex items-center gap-1.5 hover:text-primary"
                      >
                        <Phone className="size-3.5" />
                        {booking.customerPhone}
                      </a>
                    </div>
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
                      Address
                    </dt>
                    <dd className="mt-1 font-semibold leading-6 text-foreground">
                      {booking.address}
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
                  {booking.finalAmount ? (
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
                  <>
                    <Button
                      type="button"
                      size="sm"
                      className="h-9 rounded-full"
                      onClick={() => openAction(booking, "accepted")}
                    >
                      <CheckCircle2 className="size-3.5" />
                      Accept
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="h-9 rounded-full"
                      onClick={() => openAction(booking, "rejected")}
                    >
                      <XCircle className="size-3.5" />
                      Reject
                    </Button>
                  </>
                ) : booking.status === "accepted" ? (
                  <Button
                    type="button"
                    size="sm"
                    className="h-9 rounded-full"
                    onClick={() => openAction(booking, "in-progress")}
                  >
                    <Play className="size-3.5" />
                    Start job
                  </Button>
                ) : booking.status === "in-progress" ? (
                  <Button
                    type="button"
                    size="sm"
                    className="h-9 rounded-full"
                    onClick={() => openAction(booking, "completed")}
                  >
                    <CheckCircle2 className="size-3.5" />
                    Complete job
                  </Button>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No action required for this booking.
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open && !isSubmitting) {
            setPendingAction(null)
            setActionError(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">
              {pendingAction?.title}
            </DialogTitle>
            <DialogDescription>{pendingAction?.description}</DialogDescription>
          </DialogHeader>

          {pendingAction?.nextStatus === "completed" ? (
            <div>
              <Label htmlFor="finalAmount" className="text-foreground">
                Final amount (BDT)
                <span aria-hidden="true" className="ml-0.5 text-destructive">
                  *
                </span>
              </Label>
              <Input
                id="finalAmount"
                name="finalAmount"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={finalAmount}
                className="mt-2 h-11 rounded-xl border-input bg-white px-4 text-sm shadow-sm"
                onChange={(event) => {
                  setFinalAmount(event.target.value)
                  setActionError(null)
                }}
              />
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Entered in BDT. The server stores the equivalent USD amount for Stripe. The amount
                must be greater than 0 before the booking can be completed.
              </p>
            </div>
          ) : null}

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
              disabled={isSubmitting}
              onClick={() => {
                setPendingAction(null)
                setActionError(null)
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={pendingAction?.nextStatus === "rejected" ? "destructive" : "default"}
              disabled={isSubmitting}
              onClick={handleConfirm}
            >
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {isSubmitting ? "Updating..." : pendingAction?.confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
