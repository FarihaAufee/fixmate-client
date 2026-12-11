"use client"

import type { ReactNode } from "react"
import { useEffect, useState } from "react"
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  ReceiptText,
  ShieldCheck,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api/client"
import { fetchMyBookings } from "@/lib/api/bookings"
import { createCheckoutSession, fetchMyPayments } from "@/lib/api/payments"
import type { Booking, Payment } from "@/lib/api/types"
import { formatUsd, formatUsdPrice } from "@/lib/currency"
import { formatBookingDate } from "@/lib/technician-display"
import { cn } from "@/lib/utils"

type PaymentsData = {
  bookings: Booking[]
  payments: Payment[]
}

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

function PaymentsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-32 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-56 rounded-2xl" />
      <Skeleton className="h-56 rounded-2xl" />
    </div>
  )
}

export function CustomerPayments() {
  const [data, setData] = useState<PaymentsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    Promise.all([fetchMyBookings(), fetchMyPayments()]).then(
      ([bookingsResult, paymentsResult]) => {
        if (cancelled) return

        if (!bookingsResult.ok) {
          setError(bookingsResult.error)
          setIsLoading(false)
          return
        }

        if (!paymentsResult.ok) {
          setError(paymentsResult.error)
          setIsLoading(false)
          return
        }

        setData({
          bookings: bookingsResult.data,
          payments: paymentsResult.data,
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
    setCheckoutError(null)
    setReloadKey((current) => current + 1)
  }

  async function handlePayNow(booking: Booking) {
    if (payingBookingId) return

    setPayingBookingId(booking.id)
    setCheckoutError(null)

    const result = await createCheckoutSession({ bookingId: booking.id })

    if (!result.ok) {
      setCheckoutError(result.error.message)
      setPayingBookingId(null)
      toast.error("Checkout could not be started", {
        description: result.error.message,
      })
      return
    }

    if (!result.data.url) {
      setCheckoutError("Stripe did not return a checkout URL. Please try again.")
      setPayingBookingId(null)
      toast.error("Checkout could not be started", {
        description: "Stripe did not return a checkout URL. Please try again.",
      })
      return
    }

    window.location.assign(result.data.url)
  }

  if (isLoading) {
    return <PaymentsSkeleton />
  }

  if (error || !data) {
    return (
      <ApiStatePanel
        tone={error?.code === "API_URL_MISSING" ? "unavailable" : "error"}
        title="Payments unavailable"
        description={error?.message ?? "Your payment data could not be loaded."}
        action={<RetryButton onRetry={reload} />}
      />
    )
  }

  const { bookings, payments } = data
  const payableBookings = bookings.filter(
    (booking) => booking.status === "completed" && booking.paymentStatus === "unpaid"
  )
  const totalPaid = payments.reduce((total, payment) => total + payment.amount, 0)
  const amountDue = payableBookings.reduce(
    (total, booking) =>
      typeof booking.finalAmount === "number" ? total + booking.finalAmount : total,
    0
  )

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Wallet className="size-5" />}
          label="Total paid"
          value={formatUsdPrice(totalPaid)}
          detail={`${payments.length} completed payment${payments.length === 1 ? "" : "s"}`}
        />
        <StatCard
          icon={<ReceiptText className="size-5" />}
          label="Payment records"
          value={payments.length}
          detail="Confirmed by Stripe webhooks"
        />
        <StatCard
          icon={<CreditCard className="size-5" />}
          label="Amount due"
          value={formatUsdPrice(amountDue)}
          detail={`${payableBookings.length} completed booking${
            payableBookings.length === 1 ? "" : "s"
          } awaiting payment`}
        />
      </div>

      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">Payments due</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Completed bookings you can pay for now via Stripe Checkout.
            </p>
          </div>
          <Badge variant="outline" className="border-primary/15 bg-mint/40 text-primary">
            <ShieldCheck className="size-3" />
            Secure checkout
          </Badge>
        </div>

        {checkoutError ? (
          <div
            role="alert"
            className="mt-4 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">{checkoutError}</p>
              <p className="mt-1 text-xs">
                If your payment was already completed, refresh to load the latest status.
              </p>
            </div>
          </div>
        ) : null}

        {payableBookings.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-background p-4 text-sm text-muted-foreground">
            Nothing due right now. Completed bookings that still need payment will appear here.
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-border/70">
            {payableBookings.map((booking) => {
              const hasAmount =
                typeof booking.finalAmount === "number" && booking.finalAmount > 0
              const isPaying = payingBookingId === booking.id

              return (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{booking.serviceTitle}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {booking.technicianName} · Booking #
                      {booking.id.slice(-8).toUpperCase()}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-heading text-lg font-bold text-primary">
                      {hasAmount ? formatUsdPrice(booking.finalAmount as number) : "—"}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      className="h-9 rounded-full"
                      disabled={!hasAmount || payingBookingId !== null}
                      onClick={() => handlePayNow(booking)}
                    >
                      {isPaying ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <ExternalLink className="size-3.5" />
                      )}
                      {isPaying ? "Redirecting..." : "Pay now"}
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">Payment history</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirmed payments recorded after Stripe confirms each transaction.
          </p>
        </div>

        {payments.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-background p-4 text-sm text-muted-foreground">
            No payments recorded yet. Paid bookings will show up here after Stripe confirms them.
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-border/70">
            {payments.map((payment) => (
              <li
                key={payment.id}
                className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{payment.serviceTitle}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {payment.technicianName} · Booking #
                    {payment.bookingId.slice(-8).toUpperCase()}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Paid {formatBookingDate(payment.paidAt ?? payment.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="font-heading text-lg font-bold text-foreground">
                    {formatUsdPrice(payment.amount)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Stripe charged {formatUsd(payment.amount)} USD
                  </span>
                  <Badge
                    variant="outline"
                    className={cn("border-emerald-200 bg-emerald-50 text-emerald-700")}
                  >
                    <CheckCircle2 className="size-3" />
                    {payment.paymentStatus === "paid" ? "Paid" : payment.paymentStatus}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="rounded-2xl border border-border/70 bg-background p-4 text-xs leading-5 text-muted-foreground">
        Payments are confirmed by a secure Stripe webhook on the FixMate server. Returning to this
        site never marks a booking as paid by itself. Amounts are shown in BDT using FixMate&apos;s
        configured display rate; Stripe Checkout charges the original USD amount.
      </p>
    </div>
  )
}
