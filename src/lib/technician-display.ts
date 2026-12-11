import type {
  Booking,
  BookingStatus,
  ServiceApprovalStatus,
  ServiceView,
} from "@/lib/api/types"

export const bookingStatusLabels: Record<BookingStatus, string> = {
  requested: "Requested",
  accepted: "Accepted",
  rejected: "Rejected",
  "in-progress": "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
}

export const bookingStatusStyles: Record<BookingStatus, string> = {
  requested: "border-amber-200 bg-amber-50 text-amber-700",
  accepted: "border-sky-200 bg-sky-50 text-sky-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
  "in-progress": "border-indigo-200 bg-indigo-50 text-indigo-700",
  completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-slate-200 bg-slate-50 text-slate-600",
}

export const approvalStatusLabels: Record<ServiceApprovalStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
}

export const approvalStatusStyles: Record<ServiceApprovalStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
}

export function formatBookingDate(value?: string | null) {
  if (!value) return "Not provided"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "Not provided"

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export function formatPreferredDate(value?: string | null) {
  if (!value) return "Not provided"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "Not provided"

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(date)
}

export function countBookingStatuses(bookings: Booking[]) {
  return bookings.reduce<Record<BookingStatus, number>>(
    (counts, booking) => {
      counts[booking.status] += 1
      return counts
    },
    {
      requested: 0,
      accepted: 0,
      rejected: 0,
      "in-progress": 0,
      completed: 0,
      cancelled: 0,
    }
  )
}

export function countServiceStatuses(services: ServiceView[]) {
  return services.reduce(
    (counts, service) => {
      counts[service.status] += 1

      if (service.available) {
        counts.available += 1
      }

      return counts
    },
    { pending: 0, approved: 0, rejected: 0, available: 0 }
  )
}
