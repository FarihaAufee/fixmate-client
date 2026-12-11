"use client"

import type { ReactNode } from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CalendarCheck2,
  ClipboardList,
  CreditCard,
  Users,
  Wrench,
} from "lucide-react"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api/client"
import { fetchAdminStats } from "@/lib/api/admin"
import type { AdminStats } from "@/lib/api/types"
import { formatServicePrice } from "@/lib/service-details"
import { bookingStatusLabels, approvalStatusLabels } from "@/lib/technician-display"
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

function BreakdownSection({
  title,
  description,
  href,
  linkLabel,
  icon,
  rows,
}: {
  title: string
  description: string
  href: string
  linkLabel: string
  icon: ReactNode
  rows: { label: string; value: string | number }[]
}) {
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
          {icon}
        </span>
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
      </div>
      <dl className="mt-4 grid gap-2.5 text-sm">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3 border-b border-border/60 pb-2.5 last:border-0 last:pb-0"
          >
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-semibold text-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
      <Link
        href={href}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "mt-4 h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
        )}
      >
        {linkLabel}
        <ArrowRight className="size-4" />
      </Link>
    </section>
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
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-60 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}

export function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    fetchAdminStats().then((result) => {
      if (cancelled) return

      if (!result.ok) {
        setError(result.error)
        setIsLoading(false)
        return
      }

      setStats(result.data)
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

  if (error || !stats) {
    return (
      <ApiStatePanel
        tone={error?.code === "API_URL_MISSING" ? "unavailable" : "error"}
        title="Admin overview unavailable"
        description={error?.message ?? "Platform statistics could not be loaded."}
        action={<RetryButton onRetry={reload} />}
      />
    )
  }

  const { users, services, bookings, payments } = stats
  const activeBookings =
    bookings.byStatus.requested +
    bookings.byStatus.accepted +
    bookings.byStatus["in-progress"]

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Users className="size-5" />}
          label="Users"
          value={users.total}
          detail={`${users.byRole.customer} customers · ${users.byRole.technician} technicians · ${users.byRole.admin} admins`}
        />
        <StatCard
          icon={<Wrench className="size-5" />}
          label="Services"
          value={services.total}
          detail={`${services.byApprovalStatus.pending} pending · ${services.byApprovalStatus.approved} approved`}
        />
        <StatCard
          icon={<ClipboardList className="size-5" />}
          label="Bookings"
          value={bookings.total}
          detail={`${activeBookings} active · ${bookings.byStatus.completed} completed`}
        />
        <StatCard
          icon={<CreditCard className="size-5" />}
          label="Revenue"
          value={formatServicePrice(payments.totalRevenue)}
          detail={`${payments.total} payment${payments.total === 1 ? "" : "s"} recorded`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BreakdownSection
          title="Users by role"
          description="Accounts registered on the FixMate platform."
          href="/dashboard/admin/users"
          linkLabel="Manage users"
          icon={<Users className="size-5" />}
          rows={[
            { label: "Customers", value: users.byRole.customer },
            { label: "Technicians", value: users.byRole.technician },
            { label: "Admins", value: users.byRole.admin },
          ]}
        />

        <BreakdownSection
          title="Service approvals"
          description="Review and publish technician repair listings."
          href="/dashboard/admin/services"
          linkLabel="Review services"
          icon={<Wrench className="size-5" />}
          rows={[
            { label: approvalStatusLabels.pending, value: services.byApprovalStatus.pending },
            { label: approvalStatusLabels.approved, value: services.byApprovalStatus.approved },
            { label: approvalStatusLabels.rejected, value: services.byApprovalStatus.rejected },
          ]}
        />

        <BreakdownSection
          title="Bookings by status"
          description="Monitor the repair lifecycle across the platform."
          href="/dashboard/admin/bookings"
          linkLabel="View bookings"
          icon={<CalendarCheck2 className="size-5" />}
          rows={[
            { label: bookingStatusLabels.requested, value: bookings.byStatus.requested },
            { label: bookingStatusLabels.accepted, value: bookings.byStatus.accepted },
            {
              label: bookingStatusLabels["in-progress"],
              value: bookings.byStatus["in-progress"],
            },
            { label: bookingStatusLabels.completed, value: bookings.byStatus.completed },
            { label: bookingStatusLabels.rejected, value: bookings.byStatus.rejected },
            { label: bookingStatusLabels.cancelled, value: bookings.byStatus.cancelled },
          ]}
        />

        <BreakdownSection
          title="Payment transactions"
          description="Confirmed Stripe payments recorded by the server webhook."
          href="/dashboard/admin/transactions"
          linkLabel="View transactions"
          icon={<CreditCard className="size-5" />}
          rows={[
            { label: "Transactions", value: payments.total },
            {
              label: "Total revenue",
              value: formatServicePrice(payments.totalRevenue),
            },
          ]}
        />
      </div>
    </div>
  )
}
