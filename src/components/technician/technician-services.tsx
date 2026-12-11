"use client"

import type { FormEvent, ReactNode } from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  Clock3,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Wrench,
} from "lucide-react"
import { toast } from "sonner"

import { FieldError } from "@/components/auth/form-field"
import { ApiStatePanel } from "@/components/common/api-state-panel"
import { ImageUploadField } from "@/components/common/image-upload-field"
import { RetryButton } from "@/components/common/retry-button"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import type { ApiError } from "@/lib/api/client"
import {
  createService,
  deleteService,
  fetchMyServices,
  updateService,
} from "@/lib/api/services"
import type { ServiceView } from "@/lib/api/types"
import {
  emptyServiceFormValues,
  hasServiceFormErrors,
  serviceFieldLimits,
  serviceToFormValues,
  toServiceCreateInput,
  validateServiceForm,
  type ServiceFormErrors,
  type ServiceFormValues,
} from "@/lib/service-form"
import { formatServicePrice } from "@/lib/service-details"
import {
  approvalStatusLabels,
  approvalStatusStyles,
} from "@/lib/technician-display"
import { cn } from "@/lib/utils"

type EditorState =
  | { mode: "create" }
  | { mode: "edit"; service: ServiceView }
  | null

function FormFieldShell({
  id,
  label,
  error,
  hint,
  children,
  className,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  children: ReactNode
  className?: string
}) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  return (
    <div className={className}>
      <Label htmlFor={id} className="text-foreground">
        {label}
        <span aria-hidden="true" className="ml-0.5 text-destructive">
          *
        </span>
      </Label>
      {children}
      {hint && !error ? (
        <p id={hintId} className="mt-2 text-xs leading-5 text-muted-foreground">
          {hint}
        </p>
      ) : null}
      <FieldError id={errorId} message={error} />
    </div>
  )
}

function ServiceFormDialog({
  open,
  mode,
  service,
  onOpenChange,
  onSaved,
}: {
  open: boolean
  mode: "create" | "edit"
  service?: ServiceView
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}) {
  const isEdit = mode === "edit" && Boolean(service)
  const [values, setValues] = useState<ServiceFormValues>(() =>
    service ? serviceToFormValues(service) : emptyServiceFormValues()
  )
  const [errors, setErrors] = useState<ServiceFormErrors>({})
  const [formError, setFormError] = useState<ApiError | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const serviceModeOptions =
    values.serviceMode === "Home Visit" || values.serviceMode === "In Store"
      ? ["Home Visit", "In Store"]
      : [values.serviceMode, "Home Visit", "In Store"]

  function clearError(field: keyof ServiceFormErrors) {
    setErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current
    )
  }

  function updateField<K extends keyof ServiceFormValues>(
    field: K,
    value: ServiceFormValues[K]
  ) {
    setValues((current) => ({ ...current, [field]: value }))
    setFormError(null)

    if (field !== "isAvailable") {
      clearError(field as keyof ServiceFormErrors)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateServiceForm(values)
    const firstInvalidField = (
      Object.keys(nextErrors) as (keyof ServiceFormErrors)[]
    ).find((field) => nextErrors[field])

    setErrors(nextErrors)

    if (hasServiceFormErrors(nextErrors)) {
      if (firstInvalidField) {
        document.getElementById(firstInvalidField)?.focus()
      }

      toast.error("Check the highlighted fields", {
        description: "Fix the inline messages before saving the service.",
      })
      return
    }

    setIsSubmitting(true)
    setFormError(null)

    try {
      const input = toServiceCreateInput(values)
      const result =
        isEdit && service
          ? await updateService(service.id, {
              ...input,
              isAvailable: values.isAvailable,
            })
          : await createService(input)

      if (!result.ok) {
        setFormError(result.error)
        toast.error(isEdit ? "Service could not be updated" : "Service could not be created", {
          description: result.error.message,
        })
        return
      }

      toast.success(isEdit ? "Service updated" : "Service submitted for approval", {
        description: isEdit
          ? "Changes were saved and the listing is pending review again."
          : "The new service is waiting for admin approval before it appears publicly.",
      })
      onSaved()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSubmitting) onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">
            {isEdit ? "Edit service" : "Add a service"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the listing details. Saving changes resets approval to pending."
              : "Create a repair listing for customers. New services start in pending review."}
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="grid gap-4">
          <FormFieldShell
            id="title"
            label="Title"
            error={errors.title}
            hint={`Up to ${serviceFieldLimits.title} characters.`}
          >
            <Input
              id="title"
              name="title"
              value={values.title}
              maxLength={serviceFieldLimits.title}
              placeholder="e.g. Emergency pipe leak repair"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "title-error" : "title-hint"}
              className={cn(
                "mt-2 h-11 rounded-xl border-input bg-white px-4 text-sm shadow-sm",
                errors.title && "border-destructive/60"
              )}
              onChange={(event) => updateField("title", event.target.value)}
            />
          </FormFieldShell>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormFieldShell
              id="category"
              label="Category"
              error={errors.category}
              hint={`Up to ${serviceFieldLimits.category} characters.`}
            >
              <Input
                id="category"
                name="category"
                value={values.category}
                maxLength={serviceFieldLimits.category}
                placeholder="e.g. Plumbing"
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? "category-error" : "category-hint"}
                className={cn(
                  "mt-2 h-11 rounded-xl border-input bg-white px-4 text-sm shadow-sm",
                  errors.category && "border-destructive/60"
                )}
                onChange={(event) => updateField("category", event.target.value)}
              />
            </FormFieldShell>

            <FormFieldShell
              id="serviceMode"
              label="Service mode"
              error={errors.serviceMode}
            >
              <select
                id="serviceMode"
                name="serviceMode"
                value={values.serviceMode}
                aria-invalid={Boolean(errors.serviceMode)}
                aria-describedby={errors.serviceMode ? "serviceMode-error" : undefined}
                className={cn(
                  "mt-2 h-11 w-full rounded-xl border border-input bg-white px-4 text-sm shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                  errors.serviceMode && "border-destructive/60"
                )}
                onChange={(event) => updateField("serviceMode", event.target.value)}
              >
                {serviceModeOptions.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </FormFieldShell>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormFieldShell
              id="basePrice"
              label="Base price (BDT)"
              error={errors.basePrice}
              hint="Entered in BDT. The server stores the equivalent USD amount for Stripe."
            >
              <Input
                id="basePrice"
                name="basePrice"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={values.basePrice}
                placeholder="e.g. 9000"
                aria-invalid={Boolean(errors.basePrice)}
                aria-describedby={errors.basePrice ? "basePrice-error" : "basePrice-hint"}
                className={cn(
                  "mt-2 h-11 rounded-xl border-input bg-white px-4 text-sm shadow-sm",
                  errors.basePrice && "border-destructive/60"
                )}
                onChange={(event) => updateField("basePrice", event.target.value)}
              />
            </FormFieldShell>

            <FormFieldShell
              id="estimatedDuration"
              label="Estimated duration"
              error={errors.estimatedDuration}
              hint="Example: 45 minutes or 1-2 hours."
            >
              <Input
                id="estimatedDuration"
                name="estimatedDuration"
                value={values.estimatedDuration}
                maxLength={serviceFieldLimits.estimatedDuration}
                placeholder="e.g. 1-2 hours"
                aria-invalid={Boolean(errors.estimatedDuration)}
                aria-describedby={
                  errors.estimatedDuration
                    ? "estimatedDuration-error"
                    : "estimatedDuration-hint"
                }
                className={cn(
                  "mt-2 h-11 rounded-xl border-input bg-white px-4 text-sm shadow-sm",
                  errors.estimatedDuration && "border-destructive/60"
                )}
                onChange={(event) =>
                  updateField("estimatedDuration", event.target.value)
                }
              />
            </FormFieldShell>
          </div>

          <FormFieldShell
            id="serviceArea"
            label="Service area"
            error={errors.serviceArea}
            hint="Describe the area you cover or the store location."
          >
            <Input
              id="serviceArea"
              name="serviceArea"
              value={values.serviceArea}
              maxLength={serviceFieldLimits.serviceArea}
              placeholder="e.g. Austin, TX"
              aria-invalid={Boolean(errors.serviceArea)}
              aria-describedby={errors.serviceArea ? "serviceArea-error" : "serviceArea-hint"}
              className={cn(
                "mt-2 h-11 rounded-xl border-input bg-white px-4 text-sm shadow-sm",
                errors.serviceArea && "border-destructive/60"
              )}
              onChange={(event) => updateField("serviceArea", event.target.value)}
            />
          </FormFieldShell>

          <ImageUploadField
            id="image"
            label="Service image"
            purpose="service"
            value={values.image}
            onChange={(url) => updateField("image", url)}
            error={errors.image}
            hint="A clear photo helps customers understand the service."
            required
          />

          <FormFieldShell
            id="description"
            label="Description"
            error={errors.description}
            hint={`Describe the work, what is included, and anything customers should prepare. Up to ${serviceFieldLimits.description} characters.`}
          >
            <Textarea
              id="description"
              name="description"
              value={values.description}
              maxLength={serviceFieldLimits.description}
              placeholder="Explain the repair service in detail."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? "description-error" : "description-hint"}
              className={cn(
                "mt-2 min-h-32 rounded-xl border-input bg-white px-4 py-3 text-sm shadow-sm",
                errors.description && "border-destructive/60"
              )}
              onChange={(event) => updateField("description", event.target.value)}
            />
          </FormFieldShell>

          {isEdit ? (
            <label
              htmlFor="isAvailable"
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border/70 bg-background p-3.5"
            >
              <Checkbox
                id="isAvailable"
                checked={values.isAvailable}
                onCheckedChange={(checked) => updateField("isAvailable", checked)}
                className="mt-0.5"
              />
              <span className="text-sm text-foreground">
                Available for booking
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  Unavailable services stay hidden from customers while you are not taking work.
                </span>
              </span>
            </label>
          ) : null}

          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
            >
              <div className="flex gap-2">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-semibold">{formError.message}</p>
                  {formError.validationErrors?.length ? (
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                      {formError.validationErrors.map((message) => (
                        <li key={message}>{message}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
            {isEdit
              ? "Saving any edit returns this service to pending review. Admin approval is required before it appears publicly again."
              : "New services are submitted for admin approval and will remain pending until reviewed."}
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {isSubmitting
                ? "Saving..."
                : isEdit
                  ? "Save changes"
                  : "Submit service"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function TechnicianServices() {
  const [services, setServices] = useState<ServiceView[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [editor, setEditor] = useState<EditorState>(null)
  const [deleteTarget, setDeleteTarget] = useState<ServiceView | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let cancelled = false

    fetchMyServices().then((result) => {
      if (cancelled) return

      if (!result.ok) {
        setError(result.error)
        setIsLoading(false)
        return
      }

      setServices(result.data)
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

  function handleSaved() {
    setEditor(null)
    reload()
  }

  function openDeleteDialog(service: ServiceView) {
    setDeleteError(null)
    setDeleteTarget(service)
  }

  async function handleDelete() {
    if (!deleteTarget) return

    setIsDeleting(true)
    setDeleteError(null)

    const result = await deleteService(deleteTarget.id)

    if (!result.ok) {
      setDeleteError(result.error.message)
      toast.error("Service could not be deleted", {
        description: result.error.message,
      })
      setIsDeleting(false)
      return
    }

    toast.success("Service deleted", {
      description: `${deleteTarget.title} was removed from your services.`,
    })
    setDeleteTarget(null)
    setIsDeleting(false)
    reload()
  }

  const editorKey =
    editor?.mode === "edit"
      ? `edit-${editor.service.id}`
      : editor?.mode === "create"
        ? "create"
        : "closed"

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        <div className="flex gap-3">
          <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-700" />
          <p className="text-sm leading-6 text-amber-800">
            New and edited services are reviewed by an admin. Approval is reset to pending
            whenever you save changes.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {isLoading ? "Loading your services..." : `${services.length} service${services.length === 1 ? "" : "s"}`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, update, and remove the repair listings customers can request.
          </p>
        </div>
        <Button
          type="button"
          className="h-10 rounded-full px-4 text-sm shadow-sm shadow-primary/20"
          onClick={() => setEditor({ mode: "create" })}
        >
          <Plus className="size-4" />
          Add service
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={index} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ApiStatePanel
          tone={error.code === "API_URL_MISSING" ? "unavailable" : "error"}
          title="Services unavailable"
          description={error.message}
          action={<RetryButton onRetry={reload} />}
        />
      ) : services.length === 0 ? (
        <ApiStatePanel
          tone="empty"
          title="No services yet"
          description="Add your first repair service. It will appear in the marketplace after admin approval."
          action={
            <Button
              type="button"
              className="h-10 rounded-full px-4 text-sm"
              onClick={() => setEditor({ mode: "create" })}
            >
              <Plus className="size-4" />
              Add service
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {services.map((service) => {
            const canViewPublic = service.status === "approved" && service.available

            return (
              <article
                key={service.id}
                className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-heading text-lg font-bold leading-snug text-foreground">
                      {service.title}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {service.category} · {service.serviceMode}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "shrink-0",
                      approvalStatusStyles[service.status]
                    )}
                  >
                    {approvalStatusLabels[service.status]}
                  </Badge>
                </div>

                <dl className="mt-4 grid gap-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Base price</dt>
                    <dd className="font-semibold text-foreground">
                      {formatServicePrice(service.startingPrice)}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-muted-foreground">Service area</dt>
                    <dd className="max-w-[60%] text-right font-semibold text-foreground">
                      {service.area}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Duration</dt>
                    <dd className="font-semibold text-foreground">
                      {service.estimatedDuration ?? "Not provided"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Availability</dt>
                    <dd className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          service.available ? "bg-emerald-600" : "bg-red-500"
                        )}
                      />
                      {service.available ? "Available" : "Unavailable"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-auto flex flex-wrap gap-2 border-t border-border/70 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-full"
                    onClick={() => setEditor({ mode: "edit", service })}
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="h-9 rounded-full"
                    onClick={() => openDeleteDialog(service)}
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                  {canViewPublic ? (
                    <Link
                      href={`/services/${service.id}`}
                      className={cn(
                        buttonVariants({ variant: "ghost", size: "sm" }),
                        "h-9 rounded-full text-primary"
                      )}
                    >
                      View public page
                    </Link>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      )}

      <ServiceFormDialog
        key={editorKey}
        open={editor !== null}
        mode={editor?.mode === "edit" ? "edit" : "create"}
        service={editor?.mode === "edit" ? editor.service : undefined}
        onOpenChange={(open) => {
          if (!open) setEditor(null)
        }}
        onSaved={handleSaved}
      />

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleteTarget(null)
            setDeleteError(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">Delete service?</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `${deleteTarget.title} will be permanently removed. This action cannot be undone.`
                : "This service will be permanently removed."}
            </DialogDescription>
          </DialogHeader>

          {deleteError ? (
            <div
              role="alert"
              className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {deleteError}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => {
                setDeleteTarget(null)
                setDeleteError(null)
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              {isDeleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              {isDeleting ? "Deleting..." : "Delete service"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex flex-wrap gap-4 rounded-2xl border border-border/70 bg-background p-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-3.5 text-primary" />
          Keep your service area current so customers know where you work.
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Wrench className="size-3.5 text-primary" />
          Use clear descriptions and realistic starting prices.
        </span>
      </div>
    </div>
  )
}
