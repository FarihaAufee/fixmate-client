export const SERVICE_IMAGE_PLACEHOLDER = "/service-placeholder.svg"

const PLACEHOLDER_IMAGE_HOSTS = new Set([
  "placehold.co",
])

const UNOPTIMIZED_IMAGE_HOSTS = new Set([
  "placehold.co",
  "images.unsplash.com",
])

export function getServiceImageSrc(src: string | null | undefined): string {
  const value = src?.trim()

  if (!value) return SERVICE_IMAGE_PLACEHOLDER

  try {
    const { hostname } = new URL(value)
    if (PLACEHOLDER_IMAGE_HOSTS.has(hostname.toLowerCase())) {
      return SERVICE_IMAGE_PLACEHOLDER
    }
  } catch {
    return value
  }

  return value
}

export function isUnoptimizedImage(src: string | null | undefined): boolean {
  if (!src) return false
  if (src === SERVICE_IMAGE_PLACEHOLDER) return true

  try {
    return UNOPTIMIZED_IMAGE_HOSTS.has(new URL(src).hostname.toLowerCase())
  } catch {
    return false
  }
}
