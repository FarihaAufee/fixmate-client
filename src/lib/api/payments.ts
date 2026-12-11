import { apiClient, invalidResponse, isRecord, type ApiResult } from "./client"
import { apiPaths } from "./endpoints"
import type { Payment } from "./types"

export type CreateCheckoutSessionInput = {
  bookingId: string
}

export type CheckoutSession = {
  bookingId: string
  sessionId: string
  url: string | null
}

function readCheckoutSession(payload: unknown): CheckoutSession | null {
  if (!isRecord(payload)) return null
  if (typeof payload.bookingId !== "string" || typeof payload.sessionId !== "string") {
    return null
  }
  if (payload.url != null && typeof payload.url !== "string") return null

  return {
    bookingId: payload.bookingId,
    sessionId: payload.sessionId,
    url: typeof payload.url === "string" ? payload.url : null,
  }
}

export async function fetchMyPayments(): Promise<ApiResult<Payment[]>> {
  const result = await apiClient.get<unknown>(apiPaths.myPayments)

  if (!result.ok) return result

  if (!Array.isArray(result.data) || !result.data.every(isRecord)) {
    return invalidResponse("The payments response did not match the expected format.")
  }

  const data = result.data as unknown as Payment[]

  return result.meta ? { ok: true, data, meta: result.meta } : { ok: true, data }
}

export async function createCheckoutSession(
  input: CreateCheckoutSessionInput
): Promise<ApiResult<CheckoutSession>> {
  const result = await apiClient.post<unknown>(
    apiPaths.createCheckoutSession,
    input
  )

  if (!result.ok) return result

  const session = readCheckoutSession(result.data)

  if (!session) {
    return invalidResponse(
      "The checkout session response did not match the expected format."
    )
  }

  return { ok: true, data: session }
}
