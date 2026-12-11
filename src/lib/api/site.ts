import { apiClient, invalidResponse, isRecord, type ApiResult } from "./client"
import { apiPaths } from "./endpoints"
import type { PlatformStats, Testimonial } from "./types"

function isPlatformStats(value: unknown): value is PlatformStats {
  return (
    isRecord(value) &&
    typeof value.customers === "number" &&
    typeof value.technicians === "number" &&
    typeof value.completedBookings === "number" &&
    typeof value.approvedServices === "number"
  )
}

function isTestimonial(value: unknown): value is Testimonial {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.rating === "number" &&
    typeof value.review === "string"
  )
}

export async function fetchPlatformStats(): Promise<ApiResult<PlatformStats>> {
  const result = await apiClient.get<unknown>(apiPaths.public.stats)
  if (!result.ok) return result
  if (!isPlatformStats(result.data)) {
    return invalidResponse("The platform stats response did not match the expected format.")
  }
  return { ok: true, data: result.data }
}

export async function fetchTestimonials(): Promise<ApiResult<Testimonial[]>> {
  const result = await apiClient.get<unknown>(apiPaths.public.testimonials)
  if (!result.ok) return result
  if (!Array.isArray(result.data) || !result.data.every(isTestimonial)) {
    return invalidResponse("The testimonials response did not match the expected format.")
  }
  const data = result.data as Testimonial[]
  return result.meta ? { ok: true, data, meta: result.meta } : { ok: true, data }
}
