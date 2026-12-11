"use client"

import type { FormEvent, ReactNode } from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  UserRoundCheck,
  Wrench,
} from "lucide-react"
import { toast } from "sonner"

import { FieldError } from "@/components/auth/form-field"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createBooking } from "@/lib/api/bookings"
import type { ApiError } from "@/lib/api/client"
import { fetchMyServices } from "@/lib/api/services"
import type { Booking } from "@/lib/api/types"
import { useAuthSession } from "@/lib/auth-session"
import {
  bookingFieldLimits,
  getBookingFormValues,
  hasBookingErrors,
  toPreferredDateISO,
  validateBookingForm,
  type BookingFormErrors,
} from "@/lib/booking-validation"
import { formatServicePrice, type ServiceDetailView } from "@/lib/service-details"
import { formatPreferredDate } from "@/lib/technician-display"
import { cn } from "@/lib/utils"

type OwnServiceCheck = "idle" | "checking" | "own" | "not-own" | "error"

function PanelNotice({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-background p-4">
      <div className="flex gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="font-heading text-base font-bold text-foreground">{title}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
      </div>
      {action ? <div className="mt-4 flex flex-wrap gap-2">{action}</div> : null}
    </div>
  )
}

function BookingSuccess({
  booking,
  onReset,
}: {
  booking: Booking
  onReset: () => void
}) {
  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5" role="status">
      <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
        <CheckCircle2 className="size-5" />
      </span>
      <h3 className="mt-4 font-heading text-xl font-extrabold text-foreground">
        Request sent
      </h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Your booking request for {booking.serviceTitle} is waiting for technician approval.
      </p>
      <dl className="mt-4 grid gap-2 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Preferred date</dt>
          <dd className="font-semibold text-foreground">
            {formatPreferredDate(booking.preferredDate)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Status</dt>
          <dd className="font-semibold capitalize text-foreground">{booking.status}</dd>
        </div>
      </dl>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href="/dashboard/customer"
          className={cn(buttonVariants(), "h-10 rounded-full px-4 text-sm")}
        >
          Customer dashboard
        </Link>
        <Button
          type="button"
          variant="outline"
          className="h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
          onClick={onReset}
        >
          Request another repair
        </Button>
      </div>
    </div>
  )
}

function BookingForm({ detail }: { detail: ServiceDetailView }) {
  const [errors, setErrors] = useState<BookingFormErrors>({})
  const [submitError, setSubmitError] = useState<ApiError | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState<Booking | null>(null)

  function clearError(field: keyof BookingFormErrors) {
    setErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = event.currentTarget
    const values = getBookingFormValues(new FormData(form))
    const nextErrors = validateBookingForm(values)
    const firstInvalidField = (Object.keys(nextErrors) as (keyof BookingFormErrors)[]).find(
      (field) => nextErrors[field]
    )

    setErrors(nextErrors)

    if (hasBookingErrors(nextErrors)) {
      if (firstInvalidField) {
        form.querySelector<HTMLElement>(`[name="${firstInvalidField}"]`)?.focus()
      }

      toast.error("Check the highlighted fields", {
        description: "Fix the inline messages before sending your request.",
      })
      return
    }

    const preferredDate = toPreferredDateISO(values.preferredDate)

    if (!preferredDate) {
      setErrors((current) => ({
        ...current,
        preferredDate: "Choose a valid date.",
      }))
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const result = await createBooking({
        serviceId: detail.id,
        phone: values.phone,
        address: values.address,
        problemDescription: values.problemDescription,
        preferredDate,
      })

      if (!result.ok) {
        setSubmitError(result.error)
        toast.error("Request could not be sent", {
          description: result.error.message,
        })
        return
      }

      setSuccess(result.data)
      toast.success("Repair request sent", {
        description: "The technician can now review your request.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (success) {
    return <BookingSuccess booking={success} onReset={() => setSuccess(null)} />
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      <div>
        <Label htmlFor="booking-phone" className="text-foreground">
          Phone number
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        </Label>
        <Input
          id="booking-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="e.g. +1 512 555 0142"
          maxLength={bookingFieldLimits.phone}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "booking-phone-error" : undefined}
          className={cn(
            "mt-2 h-11 rounded-xl border-input bg-white px-4 text-sm shadow-sm",
            errors.phone && "border-destructive/60"
          )}
          onChange={() => clearError("phone")}
        />
        <FieldError id="booking-phone-error" message={errors.phone} />
      </div>

      <div>
        <Label htmlFor="booking-address" className="text-foreground">
          Service address
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        </Label>
        <Textarea
          id="booking-address"
          name="address"
          placeholder="Street, city, postal code"
          maxLength={bookingFieldLimits.address}
          aria-invalid={Boolean(errors.address)}
          aria-describedby={errors.address ? "booking-address-error" : undefined}
          className={cn(
            "mt-2 min-h-20 rounded-xl border-input bg-white px-4 py-3 text-sm shadow-sm",
            errors.address && "border-destructive/60"
          )}
          onChange={() => clearError("address")}
        />
        <FieldError id="booking-address-error" message={errors.address} />
      </div>

      <div>
        <Label htmlFor="booking-problem" className="text-foreground">
          Problem description
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        </Label>
        <Textarea
          id="booking-problem"
          name="problemDescription"
          placeholder="Tell the technician what needs fixing and anything they should know."
          maxLength={bookingFieldLimits.problemDescription}
          aria-invalid={Boolean(errors.problemDescription)}
          aria-describedby={
            errors.problemDescription ? "booking-problem-error" : "booking-problem-hint"
          }
          className={cn(
            "mt-2 min-h-28 rounded-xl border-input bg-white px-4 py-3 text-sm shadow-sm",
            errors.problemDescription && "border-destructive/60"
          )}
          onChange={() => clearError("problemDescription")}
        />
        {!errors.problemDescription ? (
          <p id="booking-problem-hint" className="mt-2 text-xs leading-5 text-muted-foreground">
            Up to {bookingFieldLimits.problemDescription} characters.
          </p>
        ) : null}
        <FieldError id="booking-problem-error" message={errors.problemDescription} />
      </div>

      <div>
        <Label htmlFor="booking-date" className="text-foreground">
          Preferred date
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        </Label>
        <Input
          id="booking-date"
          name="preferredDate"
          type="date"
          aria-invalid={Boolean(errors.preferredDate)}
          aria-describedby={
            errors.preferredDate ? "booking-date-error" : "booking-date-hint"
          }
          className={cn(
            "mt-2 h-11 rounded-xl border-input bg-white px-4 text-sm shadow-sm",
            errors.preferredDate && "border-destructive/60"
          )}
          onChange={() => clearError("preferredDate")}
        />
        {!errors.preferredDate ? (
          <p id="booking-date-hint" className="mt-2 text-xs leading-5 text-muted-foreground">
            Choose a future date for the technician visit.
          </p>
        ) : null}
        <FieldError id="booking-date-error" message={errors.preferredDate} />
      </div>

      {submitError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
        >
          <div className="flex gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">{submitError.message}</p>
              {submitError.validationErrors?.length ? (
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {submitError.validationErrors.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              ) : null}
              {submitError.kind === "unauthorized" ? (
                <p className="mt-2">
                  <Link href="/sign-in" className="font-semibold underline underline-offset-4">
                    Sign in again
                  </Link>
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-12 w-full rounded-full text-sm shadow-lg shadow-primary/20"
      >
        {isSubmitting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Wrench className="size-4" />
        )}
        {isSubmitting ? "Sending request..." : "Request Repair"}
      </Button>

      <p className="text-center text-xs leading-5 text-muted-foreground">
        No payment is taken now. The final quote is confirmed after inspection.
      </p>
    </form>
  )
}

function TechnicianBookingNotice({ serviceId }: { serviceId: string }) {
  const [ownServiceCheck, setOwnServiceCheck] = useState<OwnServiceCheck>("checking")

  useEffect(() => {
    let cancelled = false

    fetchMyServices().then((result) => {
      if (cancelled) return

      if (!result.ok) {
        setOwnServiceCheck("error")
        return
      }

      const isOwnService = result.data.some((service) => service.id === serviceId)
      setOwnServiceCheck(isOwnService ? "own" : "not-own")
    })

    return () => {
      cancelled = true
    }
  }, [serviceId])

  if (ownServiceCheck === "checking") {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-background p-4 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-primary" />
        Checking whether this is your service...
      </div>
    )
  }

  if (ownServiceCheck === "own") {
    return (
      <PanelNotice
        icon={<Wrench className="size-4" />}
        title="This is your service"
        description="You cannot create a booking for your own service. Manage the listing from your technician workspace."
        action={
          <Link
            href="/dashboard/technician/my-services"
            className={cn(buttonVariants(), "h-10 rounded-full px-4 text-sm")}
          >
            Manage my services
          </Link>
        }
      />
    )
  }

  return (
    <PanelNotice
      icon={<UserRoundCheck className="size-4" />}
      title="Customer account required"
      description="Technician accounts cannot request repairs. Sign in with a customer account to book this service."
      action={
        <Link
          href="/dashboard/technician"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
          )}
        >
          Technician dashboard
        </Link>
      }
    />
  )
}

export function ServiceBookingPanel({ detail }: { detail: ServiceDetailView }) {
  const { data: session, isPending, error } = useAuthSession()
  const role = session?.user.role

  const accountLabel = isPending
    ? "Checking account"
    : role === "customer"
      ? "Customer booking"
      : role === "technician"
        ? "Technician account"
        : role === "admin"
          ? "Admin account"
          : "Sign in required"

  let bookingContent: ReactNode

  if (isPending) {
    bookingContent = (
      <div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-background p-4 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-primary" />
        Checking your account...
      </div>
    )
  } else if (error) {
    bookingContent = (
      <PanelNotice
        icon={<AlertCircle className="size-4" />}
        title="We couldn't check your session"
        description="Refresh the page to try again. Your sign-in is still handled by the FixMate server."
        action={
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
            onClick={() => window.location.reload()}
          >
            Refresh page
          </Button>
        }
      />
    )
  } else if (!session) {
    bookingContent = (
      <PanelNotice
        icon={<LockKeyhole className="size-4" />}
        title="Sign in to request this repair"
        description="Repair requests are linked to your FixMate account. Sign in as a customer or create a new customer account."
        action={
          <>
            <Link
              href="/sign-in"
              className={cn(buttonVariants(), "h-10 rounded-full px-4 text-sm")}
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
              )}
            >
              Create account
            </Link>
          </>
        }
      />
    )
  } else if (!detail.available) {
    bookingContent = (
      <PanelNotice
        icon={<Clock3 className="size-4" />}
        title="Not accepting requests"
        description="This service is currently unavailable. Browse other services or check back later."
        action={
          <Link
            href="/services"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
            )}
          >
            Browse services
          </Link>
        }
      />
    )
  } else if (role === "customer") {
    bookingContent = <BookingForm detail={detail} />
  } else if (role === "technician") {
    bookingContent = <TechnicianBookingNotice key={detail.id} serviceId={detail.id} />
  } else if (role === "admin") {
    bookingContent = (
      <PanelNotice
        icon={<ShieldCheck className="size-4" />}
        title="Admin accounts cannot book services"
        description="Use a customer account to request a repair. Admin tools remain separate from customer bookings."
        action={
          <Link
            href="/dashboard/admin"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
            )}
          >
            Admin dashboard
          </Link>
        }
      />
    )
  } else {
    bookingContent = (
      <PanelNotice
        icon={<LockKeyhole className="size-4" />}
        title="Booking unavailable for this account"
        description="This account cannot create repair requests. Sign in with a customer account to continue."
      />
    )
  }

  return (
    <Card className="border-border/70 bg-card py-0 shadow-xl shadow-primary/5">
      <CardContent className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary/80">
              Booking
            </p>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-foreground">
              Request this repair
            </h2>
          </div>
          <Badge variant="outline" className="border-primary/15 bg-mint/40 text-primary">
            {accountLabel}
          </Badge>
        </div>

        <div className="mt-6 rounded-2xl border border-primary/10 bg-mint/40 p-5">
          <p className="text-sm font-medium text-muted-foreground">Starting at</p>
          <p className="mt-1 font-heading text-4xl font-extrabold text-primary">
            {formatServicePrice(detail.startingPrice)}
          </p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            The final quote is confirmed by the service provider after inspection.
          </p>
        </div>

        <dl className="mt-5 grid gap-3 text-sm">
          <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3">
            <dt className="text-muted-foreground">Duration</dt>
            <dd className="font-semibold text-foreground">
              {detail.estimatedDuration ?? "Not provided"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3">
            <dt className="text-muted-foreground">Service mode</dt>
            <dd className="font-semibold text-foreground">{detail.serviceMode}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Area</dt>
            <dd className="max-w-[55%] text-right font-semibold text-foreground">
              {detail.area}
            </dd>
          </div>
        </dl>

        <div className="mt-6 border-t border-border/60 pt-6">{bookingContent}</div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5 text-primary" />
          <MapPin className="size-3.5 text-primary" />
          <span>Times and area are confirmed with the technician.</span>
        </div>
      </CardContent>
    </Card>
  )
}
