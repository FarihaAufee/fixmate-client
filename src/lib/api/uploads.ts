import { apiClient, invalidResponse, isRecord, type ApiResult } from "./client"
import { apiPaths } from "./endpoints"

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024

export const ACCEPTED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const

export const IMAGE_UPLOAD_ACCEPT = ACCEPTED_IMAGE_MIME_TYPES.join(",")

export type ImageUploadPurpose = "profile" | "service"

export type UploadedImage = {
  url: string
  displayUrl: string
  width: number | null
  height: number | null
  size: number | null
  mime: string
  filename: string
  purpose: ImageUploadPurpose
}

export type ImageUploadInput = {
  file: File
  purpose: ImageUploadPurpose
}

const imageUploadPurposes: readonly ImageUploadPurpose[] = ["profile", "service"]

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined
}

function readNumberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

function readUploadedImage(payload: unknown): UploadedImage | null {
  if (!isRecord(payload)) return null

  const url = readString(payload.url)

  if (!url) return null

  const purpose = payload.purpose

  if (
    typeof purpose !== "string" ||
    !imageUploadPurposes.includes(purpose as ImageUploadPurpose)
  ) {
    return null
  }

  return {
    url,
    displayUrl: readString(payload.displayUrl) ?? url,
    width: readNumberOrNull(payload.width),
    height: readNumberOrNull(payload.height),
    size: readNumberOrNull(payload.size),
    mime: readString(payload.mime) ?? "",
    filename: readString(payload.filename) ?? "",
    purpose: purpose as ImageUploadPurpose,
  }
}

export function validateImageFile(file: File): string | null {
  if (!file || file.size <= 0) {
    return "Choose a non-empty image file."
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return "Image must be 5 MB or smaller."
  }

  const mime = file.type.toLowerCase()

  if (
    mime &&
    !(ACCEPTED_IMAGE_MIME_TYPES as readonly string[]).includes(mime)
  ) {
    return "Choose a JPEG, PNG, or WEBP image."
  }

  return null
}

export async function uploadImage(
  input: ImageUploadInput
): Promise<ApiResult<UploadedImage>> {
  const clientError = validateImageFile(input.file)

  if (clientError) {
    return invalidResponse(clientError)
  }

  const formData = new FormData()
  formData.append("image", input.file)
  formData.append("purpose", input.purpose)

  const result = await apiClient.post<unknown>(apiPaths.uploadImage, formData, {
    timeoutMs: 30_000,
  })

  if (!result.ok) return result

  const data = readUploadedImage(result.data)

  if (!data) {
    return invalidResponse("The upload response did not match the expected format.")
  }

  return { ok: true, data }
}
