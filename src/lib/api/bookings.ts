import { apiClient, invalidResponse, isRecord, type ApiResult } from "./client"
import { apiPaths } from "./endpoints"
import type { Booking, BookingStatus } from "./types"

export type CreateBookingInput = {
  serviceId: string
  phone: string
  address: string
  problemDescription: string
  preferredDate: string
}

export type BookingActionStatus = Extract<
  BookingStatus,
  "accepted" | "rejected" | "in-progress" | "completed"
>

export type UpdateBookingStatusInput = {
  status: BookingActionStatus
  finalAmount?: number
}

function readBooking(payload: unknown): Booking | null {
  if (!isRecord(payload) || typeof payload.id !== "string") return null
  return payload as unknown as Booking
}

async function readBookingResult(result: ApiResult<unknown>): Promise<ApiResult<Booking>> {
  if (!result.ok) return result

  const booking = readBooking(result.data)

  if (!booking) {
    return invalidResponse("The booking response did not match the expected format.")
  }

  return { ok: true, data: booking }
}

async function fetchBookingList(path: string): Promise<ApiResult<Booking[]>> {
  const result = await apiClient.get<unknown>(path)

  if (!result.ok) return result

  if (!Array.isArray(result.data) || !result.data.every(isRecord)) {
    return invalidResponse("The bookings response did not match the expected format.")
  }

  const data = result.data as unknown as Booking[]

  return result.meta ? { ok: true, data, meta: result.meta } : { ok: true, data }
}

export function fetchMyBookings(): Promise<ApiResult<Booking[]>> {
  return fetchBookingList(apiPaths.myBookings)
}

export function fetchTechnicianBookings(): Promise<ApiResult<Booking[]>> {
  return fetchBookingList(apiPaths.technicianBookings)
}

export async function createBooking(
  input: CreateBookingInput
): Promise<ApiResult<Booking>> {
  return readBookingResult(await apiClient.post<unknown>(apiPaths.bookings, input))
}

export async function cancelBooking(id: string): Promise<ApiResult<Booking>> {
  return readBookingResult(await apiClient.patch<unknown>(apiPaths.cancelBooking(id)))
}

export async function updateBookingStatus(
  id: string,
  input: UpdateBookingStatusInput
): Promise<ApiResult<Booking>> {
  return readBookingResult(
    await apiClient.patch<unknown>(apiPaths.updateBookingStatus(id), input)
  )
}

export type SubmitReviewInput = {
  rating: number
  review: string
}

export async function submitBookingReview(
  id: string,
  input: SubmitReviewInput
): Promise<ApiResult<Booking>> {
  return readBookingResult(
    await apiClient.post<unknown>(apiPaths.submitBookingReview(id), input)
  )
}
