"use client"

import type { ReactNode } from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Wallet,
} from "lucide-react"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api/client"
import { fetchMyBookings } from "@/lib/api/bookings"
import type { Booking } from "@/lib/api/types"
import { formatServicePrice } from "@/lib/service-details"
import {
  bookingStatusLabels,
  bookingStatusStyles,
  countBookingStatuses,
  formatBookingDate,
  formatPreferredDate,
} from "@/lib/technician-display"
import { cn } from "@/lib/utils"

function StatCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: ReactNode
  label: string
  value: string | number
  detail: string
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-heading text-3xl font-extrabold text-foreground">{value}</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-xl bg-mint text-primary">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">{detail}</p>
    </div>
  )
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-32 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-56 rounded-2xl" />
    </div>
  )
}

export function CustomerOverview() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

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

  if (isLoading) {
    return <OverviewSkeleton />
  }

  if (error) {
    return (
      <ApiStatePanel
        tone={error.code === "API_URL_MISSING" ? "unavailable" : "error"}
        title="Customer overview unavailable"
        description={error.message}
        action={<RetryButton onRetry={reload} />}
      />
    )
  }

  const counts = countBookingStatuses(bookings)
  const activeCount =
    counts.requested + counts.accepted + counts["in-progress"]
  const unpaidCount = bookings.filter(
    (booking) => booking.paymentStatus === "unpaid" && booking.status !== "cancelled"
  ).length
  const completedValue = bookings.reduce(
    (total, booking) =>
      booking.status === "completed" && typeof booking.finalAmount === "number"
        ? total + booking.finalAmount
        : total,
    0
  )
  const recentBookings = bookings.slice(0, 3)

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<ClipboardList className="size-5" />}
          label="Total bookings"
          value={bookings.length}
          detail={`${counts.requested} awaiting technician review`}
        />
        <StatCard
          icon={<CalendarClock className="size-5" />}
          label="Active jobs"
          value={activeCount}
          detail={`${counts.accepted} accepted · ${counts["in-progress"]} in progress`}
        />
        <StatCard
          icon={<CheckCircle2 className="size-5" />}
          label="Completed"
          value={counts.completed}
          detail={`${formatServicePrice(completedValue)} completed value`}
        />
        <StatCard
          icon={<Wallet className="size-5" />}
          label="Unpaid"
          value={unpaidCount}
          detail="Bookings still awaiting payment"
        />
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-primary/20 bg-mint/30 p-5">
          <p className="font-heading text-lg font-bold text-foreground">
            You have no bookings yet
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Browse repair services and send your first booking request to a technician.
          </p>
          <Link
            href="/services"
            className={cn(
              buttonVariants(),
              "mt-4 h-10 rounded-full px-4 text-sm shadow-sm shadow-primary/20"
            )}
          >
            Browse services
            <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : null}

      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">Latest bookings</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your three most recent repair requests.
            </p>
          </div>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View all
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-background p-4 text-sm text-muted-foreground">
            No bookings yet. Recent requests will appear here.
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-border/70">
            {recentBookings.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{booking.serviceTitle}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {booking.technicianName} · Preferred {formatPreferredDate(booking.preferredDate)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge
                    variant="outline"
                    className={cn(bookingStatusStyles[booking.status])}
                  >
                    {bookingStatusLabels[booking.status]}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatServicePrice(
                      typeof booking.finalAmount === "number"
                        ? booking.finalAmount
                        : booking.basePrice
                    )}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
              <ClipboardList className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">Booking status</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {counts.requested} requested · {counts.accepted} accepted ·{" "}
                {counts["in-progress"]} in progress · {counts.completed} completed ·{" "}
                {counts.rejected} rejected · {counts.cancelled} cancelled.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/customer/bookings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-4 h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
            )}
          >
            Manage bookings
            <ArrowRight className="size-4" />
          </Link>
        </section>

        <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
              <CreditCard className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">Payments</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Payment updates appear once a technician completes a job. Booking requests do not
                charge you up front.
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Last activity:{" "}
            {recentBookings[0]
              ? formatBookingDate(recentBookings[0].createdAt)
              : "No bookings yet"}
          </p>
        </section>
      </div>
    </div>
  )
}
