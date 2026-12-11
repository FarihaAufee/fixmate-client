"use client"

import { useEffect, useState } from "react"
import { Info, ShieldCheck } from "lucide-react"

import { AdminPagination } from "@/components/admin/admin-pagination"
import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ApiError } from "@/lib/api/client"
import { fetchAdminBookings } from "@/lib/api/admin"
import {
  bookingPaymentStatuses,
  bookingStatuses,
  type Booking,
  type BookingPaymentStatus,
  type BookingStatus,
} from "@/lib/api/types"
import { formatServicePrice } from "@/lib/service-details"
import {
  bookingStatusLabels,
  bookingStatusStyles,
  formatBookingDate,
  formatPreferredDate,
} from "@/lib/technician-display"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 20

type StatusFilter = BookingStatus | "all"
type PaymentFilter = BookingPaymentStatus | "all"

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
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} className="h-16 rounded-xl" />
      ))}
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/60 py-2 text-sm last:border-0">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium text-foreground">{value}</dd>
    </div>
  )
}

export function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [total, setTotal] = useState<number | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all")
  const [selected, setSelected] = useState<Booking | null>(null)

  useEffect(() => {
    let cancelled = false

    fetchAdminBookings({
      status: statusFilter === "all" ? undefined : statusFilter,
      paymentStatus: paymentFilter === "all" ? undefined : paymentFilter,
      page,
      limit: PAGE_SIZE,
    }).then((result) => {
      if (cancelled) return

      if (!result.ok) {
        setError(result.error)
        setIsLoading(false)
        return
      }

      setBookings(result.data)
      setTotal(result.meta?.total)
      setIsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [page, paymentFilter, reloadKey, statusFilter])

  function reload() {
    setIsLoading(true)
    setError(null)
    setReloadKey((current) => current + 1)
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
        <div className="flex gap-3">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sky-700" />
          <p className="text-sm leading-6 text-sky-800">
            Bookings are read-only for admins. Customers create requests and technicians manage
            their progress.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <label className="block w-full sm:w-48">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Booking status
          </span>
          <select
            value={statusFilter}
            onChange={(event) => {
              setPage(1)
              setStatusFilter(event.target.value as StatusFilter)
            }}
            className="mt-2 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All statuses</option>
            {bookingStatuses.map((status) => (
              <option key={status} value={status}>
                {bookingStatusLabels[status]}
              </option>
            ))}
          </select>
        </label>

        <label className="block w-full sm:w-48">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Payment
          </span>
          <select
            value={paymentFilter}
            onChange={(event) => {
              setPage(1)
              setPaymentFilter(event.target.value as PaymentFilter)
            }}
            className="mt-2 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All payments</option>
            {bookingPaymentStatuses.map((status) => (
              <option key={status} value={status}>
                {paymentStatusLabels[status]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isLoading ? (
        <BookingsSkeleton />
      ) : error ? (
        <ApiStatePanel
          tone={error.code === "API_URL_MISSING" ? "unavailable" : "error"}
          title="Bookings unavailable"
          description={error.message}
          action={<RetryButton onRetry={reload} />}
        />
      ) : bookings.length === 0 ? (
        <ApiStatePanel
          tone="empty"
          title="No bookings found"
          description="No bookings match the selected status and payment filters."
          action={
            statusFilter !== "all" || paymentFilter !== "all" ? (
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-full px-4 text-sm"
                onClick={() => {
                  setStatusFilter("all")
                  setPaymentFilter("all")
                  setPage(1)
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="rounded-2xl border border-border/70 bg-card p-2 shadow-sm sm:p-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead className="hidden md:table-cell">Customer</TableHead>
                  <TableHead className="hidden lg:table-cell">Technician</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">Payment</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="whitespace-normal">
                      <p className="font-semibold text-foreground">{booking.serviceTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {booking.category} · {formatPreferredDate(booking.preferredDate)}
                      </p>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <p className="font-medium text-foreground">{booking.customerName}</p>
                      <p className="text-xs text-muted-foreground">{booking.customerEmail}</p>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">
                      {booking.technicianName}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(bookingStatusStyles[booking.status])}
                      >
                        {bookingStatusLabels[booking.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge
                        variant="outline"
                        className={cn(paymentStatusStyles[booking.paymentStatus])}
                      >
                        {paymentStatusLabels[booking.paymentStatus]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-foreground">
                      {formatServicePrice(booking.finalAmount ?? booking.basePrice)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-9 rounded-full"
                        onClick={() => setSelected(booking)}
                      >
                        <Info className="size-4" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <AdminPagination
            page={page}
            limit={PAGE_SIZE}
            total={total}
            onPageChange={setPage}
          />
        </>
      )}

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">
              {selected?.serviceTitle ?? "Booking details"}
            </DialogTitle>
            <DialogDescription>
              {selected
                ? `${selected.category} · Booked ${formatBookingDate(selected.createdAt)}`
                : "Read-only booking information."}
            </DialogDescription>
          </DialogHeader>

          {selected ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant="outline"
                  className={cn(bookingStatusStyles[selected.status])}
                >
                  {bookingStatusLabels[selected.status]}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(paymentStatusStyles[selected.paymentStatus])}
                >
                  {paymentStatusLabels[selected.paymentStatus]}
                </Badge>
                <Badge
                  variant="outline"
                  className="border-slate-200 bg-slate-50 text-slate-600"
                >
                  {formatServicePrice(selected.finalAmount ?? selected.basePrice)}
                </Badge>
              </div>

              <dl>
                <DetailRow
                  label="Customer"
                  value={`${selected.customerName} · ${selected.customerEmail}`}
                />
                <DetailRow label="Customer phone" value={selected.customerPhone} />
                <DetailRow label="Technician" value={selected.technicianName} />
                <DetailRow label="Technician email" value={selected.technicianEmail} />
                <DetailRow label="Preferred date" value={formatPreferredDate(selected.preferredDate)} />
                <DetailRow label="Address" value={selected.address} />
                {selected.finalAmount != null ? (
                  <DetailRow
                    label="Final amount"
                    value={formatServicePrice(selected.finalAmount)}
                  />
                ) : null}
              </dl>

              <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Problem description
                </p>
                <p className="mt-1.5 text-sm leading-6 text-foreground">
                  {selected.problemDescription || "No description provided."}
                </p>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
