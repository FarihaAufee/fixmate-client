import type { Metadata } from "next"
import Link from "next/link"
import { CreditCard, LayoutDashboard, XCircle } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Payment cancelled",
  description: "Your Stripe checkout was cancelled. No payment was taken.",
}

export default function PaymentCancelPage() {
  return (
    <div className="container-page py-16 sm:py-24">
      <div className="mx-auto max-w-xl rounded-3xl border border-border/70 bg-card p-8 text-center shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <XCircle className="size-7" />
        </span>
        <h1 className="mt-5 font-heading text-3xl font-extrabold text-foreground">
          Payment cancelled
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          No payment was taken. You can return to your bookings and try again whenever you are
          ready.
        </p>
        <p className="mt-4 rounded-xl border border-border/70 bg-background px-3.5 py-2.5 text-xs leading-5 text-muted-foreground">
          FixMate shows prices in BDT using its configured display rate. Stripe Checkout charges
          the original USD amount, so your Stripe receipt shows USD.
        </p>
        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/customer/bookings"
            className={cn(buttonVariants(), "h-11 rounded-full px-5 text-sm")}
          >
            Back to bookings
          </Link>
          <Link
            href="/dashboard/customer/payments"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 rounded-full border-primary/15 bg-white px-5 text-sm"
            )}
          >
            <CreditCard className="size-4" />
            View payments
          </Link>
        </div>
        <Link
          href="/dashboard/customer"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <LayoutDashboard className="size-3.5" />
          Customer dashboard
        </Link>
      </div>
    </div>
  )
}
