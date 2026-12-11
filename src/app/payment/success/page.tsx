import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2, CreditCard, LayoutDashboard } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Payment successful",
  description: "Your Stripe payment was received and is being confirmed by FixMate.",
}

export default function PaymentSuccessPage() {
  return (
    <div className="container-page py-16 sm:py-24">
      <div className="mx-auto max-w-xl rounded-3xl border border-border/70 bg-card p-8 text-center shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="size-7" />
        </span>
        <h1 className="mt-5 font-heading text-3xl font-extrabold text-foreground">
          Payment received
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Stripe accepted your payment. The FixMate server confirms payments through a secure
          Stripe webhook, so your booking will show as paid once that confirmation is processed.
        </p>
        <p className="mt-4 rounded-xl border border-border/70 bg-background px-3.5 py-2.5 text-xs leading-5 text-muted-foreground">
          FixMate shows prices in BDT using its configured display rate. Stripe processes payments
          in USD, so your Stripe receipt shows the original USD amount.
        </p>
        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/customer/payments"
            className={cn(buttonVariants(), "h-11 rounded-full px-5 text-sm")}
          >
            <CreditCard className="size-4" />
            View payment history
          </Link>
          <Link
            href="/dashboard/customer/bookings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 rounded-full border-primary/15 bg-white px-5 text-sm"
            )}
          >
            Back to bookings
          </Link>
        </div>
        <p className="mt-6 text-xs leading-5 text-muted-foreground">
          If your payment status has not updated yet, refresh the payments page in a few moments.
        </p>
        <Link
          href="/dashboard/customer"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <LayoutDashboard className="size-3.5" />
          Customer dashboard
        </Link>
      </div>
    </div>
  )
}
