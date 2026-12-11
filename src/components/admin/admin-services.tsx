"use client"

import { useEffect, useMemo, useState } from "react"
import {
  AlertCircle,
  Check,
  Loader2,
  MapPin,
  Timer,
  UserRound,
  Wrench,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { AdminPagination } from "@/components/admin/admin-pagination"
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
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api/client"
import {
  approveAdminService,
  fetchAdminServices,
  rejectAdminService,
} from "@/lib/api/services"
import type { ServiceApprovalStatus, ServiceView } from "@/lib/api/types"
import { formatServicePrice } from "@/lib/service-details"
import {
  approvalStatusLabels,
  approvalStatusStyles,
  formatBookingDate,
} from "@/lib/technician-display"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 12

type StatusFilter = ServiceApprovalStatus | "all"
type ReviewAction = "approve" | "reject"

const actionCopy: Record<ReviewAction, { title: string; verb: string; confirm: string }> = {
  approve: {
    title: "Approve service",
    verb: "approve",
    confirm: "Approve service",
  },
  reject: {
    title: "Reject service",
    verb: "reject",
    confirm: "Reject service",
  },
}

function ServicesSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} className="h-64 rounded-2xl" />
      ))}
    </div>
  )
}

export function AdminServices() {
  const [allServices, setAllServices] = useState<ServiceView[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending")
  const [target, setTarget] = useState<{ service: ServiceView; action: ReviewAction } | null>(
    null
  )
  const [actionError, setActionError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false

    fetchAdminServices({
      status: statusFilter === "all" ? undefined : statusFilter,
    }).then((result) => {
      if (cancelled) return

      if (!result.ok) {
        setError(result.error)
        setIsLoading(false)
        return
      }

      setAllServices(result.data)
      setIsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [reloadKey, statusFilter])

  const total = allServices.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const services = useMemo(
    () => allServices.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [allServices, currentPage]
  )

  function reload() {
    setIsLoading(true)
    setError(null)
    setReloadKey((current) => current + 1)
  }

  function openReview(service: ServiceView, action: ReviewAction) {
    setActionError(null)
    setTarget({ service, action })
  }

  async function handleConfirmReview() {
    if (!target) return

    setIsSubmitting(true)
    setActionError(null)

    try {
      const result =
        target.action === "approve"
          ? await approveAdminService(target.service.id)
          : await rejectAdminService(target.service.id)

      if (!result.ok) {
        setActionError(result.error.message)
        toast.error("Service could not be updated", {
          description: result.error.message,
        })
        return
      }

      toast.success(
        target.action === "approve" ? "Service approved" : "Service rejected",
        {
          description: `${result.data.title} is now ${approvalStatusLabels[
            result.data.approvalStatus
          ].toLowerCase()}.`,
        }
      )
      setTarget(null)
      reload()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Review queue
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Approve technician listings to publish them, or reject listings that need changes.
          </p>
        </div>
        <label className="block w-full sm:w-52">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Filter by status
          </span>
          <select
            value={statusFilter}
            onChange={(event) => {
              setPage(1)
              setStatusFilter(event.target.value as StatusFilter)
            }}
            className="mt-2 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="pending">Pending review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All services</option>
          </select>
        </label>
      </div>

      {isLoading ? (
        <ServicesSkeleton />
      ) : error ? (
        <ApiStatePanel
          tone={error.code === "API_URL_MISSING" ? "unavailable" : "error"}
          title="Services unavailable"
          description={error.message}
          action={<RetryButton onRetry={reload} />}
        />
      ) : allServices.length === 0 ? (
        <ApiStatePanel
          tone="empty"
          title={
            statusFilter === "pending"
              ? "Nothing waiting for review"
              : "No services found"
          }
          description={
            statusFilter === "pending"
              ? "New technician listings will appear here for approval."
              : "No listings match the selected status."
          }
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => {
              return (
                <article
                  key={service.id}
                  className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
                      <Wrench className="size-5" />
                    </span>
                    <Badge
                      variant="outline"
                      className={cn(approvalStatusStyles[service.status])}
                    >
                      {approvalStatusLabels[service.status]}
                    </Badge>
                  </div>

                  <h3 className="mt-3 font-heading text-lg font-bold leading-snug text-foreground">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    {service.category} · {service.serviceMode}
                  </p>

                  {service.summary ? (
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                      {service.summary}
                    </p>
                  ) : null}

                  <dl className="mt-3 grid gap-1.5 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <UserRound className="size-3.5 text-primary" />
                      <span className="truncate">{service.technicianName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="size-3.5 text-primary" />
                      <span className="truncate">{service.area}</span>
                    </div>
                    {service.estimatedDuration ? (
                      <div className="flex items-center gap-2">
                        <Timer className="size-3.5 text-primary" />
                        <span className="truncate">{service.estimatedDuration}</span>
                      </div>
                    ) : null}
                  </dl>

                  <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                    <div>
                      <p className="font-heading text-lg font-extrabold text-foreground">
                        {formatServicePrice(service.startingPrice)}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {service.available ? "Available" : "Paused"}
                        {service.createdAt
                          ? ` · ${formatBookingDate(service.createdAt)}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {service.status !== "approved" ? (
                        <Button
                          type="button"
                          size="sm"
                          className="h-9 rounded-full"
                          onClick={() => openReview(service, "approve")}
                        >
                          <Check className="size-4" />
                          Approve
                        </Button>
                      ) : null}
                      {service.status !== "rejected" ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-9 rounded-full border-red-200 text-red-600 hover:bg-red-50"
                          onClick={() => openReview(service, "reject")}
                        >
                          <X className="size-4" />
                          Reject
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          <AdminPagination
            page={currentPage}
            limit={PAGE_SIZE}
            total={total}
            onPageChange={setPage}
          />
        </>
      )}

      <Dialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open && !isSubmitting) {
            setTarget(null)
            setActionError(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">
              {target ? actionCopy[target.action].title : "Review service"}
            </DialogTitle>
            <DialogDescription>
              {target
                ? `You are about to ${actionCopy[target.action].verb} “${target.service.title}”. ${
                    target.action === "approve"
                      ? "It will become visible in the marketplace."
                      : "The technician will need to update and resubmit it."
                  }`
                : "Review this service listing."}
            </DialogDescription>
          </DialogHeader>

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
                setTarget(null)
                setActionError(null)
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={target?.action === "reject" ? "destructive" : "default"}
              disabled={isSubmitting}
              onClick={handleConfirmReview}
            >
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {isSubmitting
                ? "Working..."
                : target
                  ? actionCopy[target.action].confirm
                  : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
