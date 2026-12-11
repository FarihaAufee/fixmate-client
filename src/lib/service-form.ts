import type { ServiceCreateInput } from "@/lib/api/services"
import type { ServiceView } from "@/lib/api/types"
import { bdtToUsd, usdToBdt } from "@/lib/currency"

export type ServiceFormValues = {
  title: string
  category: string
  description: string
  image: string
  basePrice: string
  estimatedDuration: string
  serviceMode: string
  serviceArea: string
  isAvailable: boolean
}

export type ServiceFormErrors = Partial<
  Record<keyof Omit<ServiceFormValues, "isAvailable">, string>
>

export const serviceFieldLimits = {
  title: 160,
  category: 80,
  description: 5000,
  image: 2048,
  estimatedDuration: 80,
  serviceMode: 80,
  serviceArea: 160,
} as const

export function emptyServiceFormValues(): ServiceFormValues {
  return {
    title: "",
    category: "",
    description: "",
    image: "",
    basePrice: "",
    estimatedDuration: "",
    serviceMode: "Home Visit",
    serviceArea: "",
    isAvailable: true,
  }
}

export function serviceToFormValues(service: ServiceView): ServiceFormValues {
  return {
    title: service.title,
    category: service.category,
    description: service.description ?? "",
    image: service.image ?? "",
    basePrice: String(usdToBdt(service.startingPrice)),
    estimatedDuration: service.estimatedDuration ?? "",
    serviceMode: service.serviceMode || "Home Visit",
    serviceArea: service.area,
    isAvailable: service.available,
  }
}

function validateTextField(
  errors: ServiceFormErrors,
  field: keyof typeof serviceFieldLimits,
  value: string,
  label: string
) {
  if (!value.trim()) {
    errors[field] = `${label} is required.`
    return
  }

  if (value.trim().length > serviceFieldLimits[field]) {
    errors[field] = `${label} must be at most ${serviceFieldLimits[field]} characters.`
  }
}

export function validateServiceForm(values: ServiceFormValues): ServiceFormErrors {
  const errors: ServiceFormErrors = {}

  validateTextField(errors, "title", values.title, "Title")
  validateTextField(errors, "category", values.category, "Category")
  validateTextField(errors, "description", values.description, "Description")
  validateTextField(errors, "image", values.image, "Image")
  validateTextField(
    errors,
    "estimatedDuration",
    values.estimatedDuration,
    "Estimated duration"
  )
  validateTextField(errors, "serviceMode", values.serviceMode, "Service mode")
  validateTextField(errors, "serviceArea", values.serviceArea, "Service area")

  if (!values.basePrice.trim()) {
    errors.basePrice = "Base price is required."
  } else {
    const price = Number(values.basePrice)

    if (!Number.isFinite(price) || price < 0) {
      errors.basePrice = "Base price must be a number greater than or equal to 0."
    }
  }

  return errors
}

export function hasServiceFormErrors(errors: ServiceFormErrors) {
  return Object.values(errors).some(Boolean)
}

export function toServiceCreateInput(values: ServiceFormValues): ServiceCreateInput {
  return {
    title: values.title.trim(),
    category: values.category.trim(),
    description: values.description.trim(),
    image: values.image.trim(),
    basePrice: bdtToUsd(Number(values.basePrice)),
    estimatedDuration: values.estimatedDuration.trim(),
    serviceMode: values.serviceMode.trim(),
    serviceArea: values.serviceArea.trim(),
  }
}
