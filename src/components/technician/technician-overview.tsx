"use client"

import type { ReactNode } from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  Wrench,
} from "lucide-react"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api/client"
import { fetchTechnicianBookings } from "@/lib/api/bookings"
import { fetchMyServices } from "@/lib/api/services"
import type { Booking, ServiceView } from "@/lib/api/types"
import {
  bookingStatusLabels,
  bookingStatusStyles,
  countBookingStatuses,
  countServiceStatuses,
  formatBookingDate,
} from "@/lib/technician-display"
import { cn } from "@/lib/utils"

type OverviewData = {
  services: ServiceView[]
  bookings: Booking[]
}

function StatCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: ReactNode
  label: string
  value: number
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
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-44 rounded-2xl" />
        <Skeleton className="h-44 rounded-2xl" />
      </div>
      <Skeleton className="h-56 rounded-2xl" />
    </div>
  )
}

export function TechnicianOverview() {
  const [data, setData] = useState<OverviewData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    Promise.all([fetchMyServices(), fetchTechnicianBookings()]).then(
      ([servicesResult, bookingsResult]) => {
        if (cancelled) return

        if (!servicesResult.ok) {
          setError(servicesResult.error)
          setIsLoading(false)
          return
        }

        if (!bookingsResult.ok) {
          setError(bookingsResult.error)
          setIsLoading(false)
          return
        }

        setData({
          services: servicesResult.data,
          bookings: bookingsResult.data,
        })
        setIsLoading(false)
      }
    )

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

  if (error || !data) {
    return (
      <ApiStatePanel
        tone={error?.code === "API_URL_MISSING" ? "unavailable" : "error"}
        title="Technician overview unavailable"
        description={error?.message ?? "The dashboard data could not be loaded."}
        action={<RetryButton onRetry={reload} />}
      />
    )
  }

  const { services, bookings } = data
  const serviceCounts = countServiceStatuses(services)
  const bookingCounts = countBookingStatuses(bookings)
  const openRequests =
    bookingCounts.requested + bookingCounts.accepted + bookingCounts["in-progress"]
  const recentBookings = bookings.slice(0, 3)

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Wrench className="size-5" />}
          label="Services"
          value={services.length}
          detail={`${serviceCounts.approved} approved · ${serviceCounts.pending} pending`}
        />
        <StatCard
          icon={<ClipboardList className="size-5" />}
          label="Open requests"
          value={openRequests}
          detail={`${bookingCounts.requested} new · ${bookingCounts.accepted} accepted`}
        />
        <StatCard
          icon={<BriefcaseBusiness className="size-5" />}
          label="In progress"
          value={bookingCounts["in-progress"]}
          detail="Jobs currently underway"
        />
        <StatCard
          icon={<CheckCircle2 className="size-5" />}
          label="Completed"
          value={bookingCounts.completed}
          detail="Repair jobs you have completed"
        />
      </div>

      {services.length === 0 && bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-primary/20 bg-mint/30 p-5">
          <p className="font-heading text-lg font-bold text-foreground">
            Start by publishing a service
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Add your first repair service so customers can find you and request bookings.
          </p>
          <Link
            href="/dashboard/technician/my-services"
            className={cn(
              buttonVariants(),
              "mt-4 h-10 rounded-full px-4 text-sm shadow-sm shadow-primary/20"
            )}
          >
            Add a service
            <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
              <Wrench className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">My services</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {services.length} service{services.length === 1 ? "" : "s"} in your workspace.
                New and edited listings return to pending review.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/technician/my-services"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-4 h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
            )}
          >
            Manage services
            <ArrowRight className="size-4" />
          </Link>
        </section>

        <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
              <ClipboardList className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">Booking requests</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {bookings.length} total request{bookings.length === 1 ? "" : "s"} ·{" "}
                {openRequests} open · {bookingCounts.completed} completed.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/technician/requests"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-4 h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
            )}
          >
            Review requests
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </div>

      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">Latest requests</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The three newest bookings sent to your account.
            </p>
          </div>
          <Link
            href="/dashboard/technician/requests"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View all
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-background p-4 text-sm text-muted-foreground">
            No booking requests yet. Customer requests will appear here.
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
                    {booking.customerName} · {formatBookingDate(booking.createdAt)}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "shrink-0",
                    bookingStatusStyles[booking.status]
                  )}
                >
                  {bookingStatusLabels[booking.status]}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
