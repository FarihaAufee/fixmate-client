import {
  apiClient,
  invalidResponse,
  isRecord,
  type ApiQuery,
  type ApiResult,
} from "./client"
import { apiPaths } from "./endpoints"
import type {
  AdminReview,
  AdminStats,
  AdminUser,
  Booking,
  BookingPaymentStatus,
  BookingStatus,
  Payment,
  ReviewStatus,
  UserRole,
} from "./types"

export type AdminUserListQuery = {
  role?: UserRole
  search?: string
  page?: number
  limit?: number
}

export type AdminBookingListQuery = {
  status?: BookingStatus
  paymentStatus?: BookingPaymentStatus
  page?: number
  limit?: number
}

export type AdminTransactionListQuery = {
  from?: string
  to?: string
  technicianEmail?: string
  page?: number
  limit?: number
}

export type UpdateAdminUserRoleInput = {
  role: "customer" | "technician"
}

function readAdminUser(payload: unknown): AdminUser | null {
  if (!isRecord(payload)) return null
  if (typeof payload.id !== "string" || typeof payload.email !== "string") {
    return null
  }

  return payload as unknown as AdminUser
}

function isAdminStats(value: unknown): value is AdminStats {
  return (
    isRecord(value) &&
    isRecord(value.users) &&
    isRecord(value.services) &&
    isRecord(value.bookings) &&
    isRecord(value.payments)
  )
}

async function fetchAdminList<T>(
  path: string,
  query: ApiQuery
): Promise<ApiResult<T[]>> {
  const result = await apiClient.get<unknown>(path, { query })

  if (!result.ok) return result

  if (!Array.isArray(result.data) || !result.data.every(isRecord)) {
    return invalidResponse("The admin response did not match the expected format.")
  }

  const data = result.data as unknown as T[]

  return result.meta ? { ok: true, data, meta: result.meta } : { ok: true, data }
}

export function fetchAdminUsers(
  query: AdminUserListQuery = {}
): Promise<ApiResult<AdminUser[]>> {
  return fetchAdminList<AdminUser>(apiPaths.admin.users, query)
}

export async function updateAdminUserRole(
  id: string,
  input: UpdateAdminUserRoleInput
): Promise<ApiResult<AdminUser>> {
  const result = await apiClient.patch<unknown>(apiPaths.admin.userRole(id), input)

  if (!result.ok) return result

  const user = readAdminUser(result.data)

  if (!user) {
    return invalidResponse("The admin user response did not match the expected format.")
  }

  return { ok: true, data: user }
}

export async function fetchAdminStats(): Promise<ApiResult<AdminStats>> {
  const result = await apiClient.get<unknown>(apiPaths.admin.stats)

  if (!result.ok) return result

  if (!isAdminStats(result.data)) {
    return invalidResponse("The admin stats response did not match the expected format.")
  }

  return { ok: true, data: result.data }
}

export function fetchAdminBookings(
  query: AdminBookingListQuery = {}
): Promise<ApiResult<Booking[]>> {
  return fetchAdminList<Booking>(apiPaths.admin.bookings, query)
}

export function fetchAdminTransactions(
  query: AdminTransactionListQuery = {}
): Promise<ApiResult<Payment[]>> {
  return fetchAdminList<Payment>(apiPaths.admin.transactions, query)
}

export type AdminReviewListQuery = {
  status?: ReviewStatus
}

function isAdminReview(value: unknown): value is AdminReview {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.bookingId === "string" &&
    typeof value.customerName === "string" &&
    typeof value.rating === "number" &&
    typeof value.review === "string" &&
    typeof value.status === "string"
  )
}

export async function fetchAdminReviews(
  query: AdminReviewListQuery = {}
): Promise<ApiResult<AdminReview[]>> {
  const result = await apiClient.get<unknown>(apiPaths.admin.reviews, { query })
  if (!result.ok) return result
  if (!Array.isArray(result.data) || !result.data.every(isAdminReview)) {
    return invalidResponse("The admin reviews response did not match the expected format.")
  }
  const data = result.data as AdminReview[]
  return result.meta ? { ok: true, data, meta: result.meta } : { ok: true, data }
}

async function readReviewResult(result: ApiResult<unknown>): Promise<ApiResult<AdminReview>> {
  if (!result.ok) return result
  if (!isAdminReview(result.data)) {
    return invalidResponse("The review response did not match the expected format.")
  }
  return { ok: true, data: result.data }
}

export async function approveAdminReview(id: string): Promise<ApiResult<AdminReview>> {
  return readReviewResult(await apiClient.patch<unknown>(apiPaths.admin.approveReview(id)))
}

export async function rejectAdminReview(id: string): Promise<ApiResult<AdminReview>> {
  return readReviewResult(await apiClient.patch<unknown>(apiPaths.admin.rejectReview(id)))
}
