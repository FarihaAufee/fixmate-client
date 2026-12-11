import type { ServiceRepairInformation, ServiceView, TechnicianProfile } from "@/lib/api/types"
import { formatUsdPrice } from "@/lib/currency"
import { getServiceImageSrc } from "@/lib/image-src"

export type ServiceDetailView = {
  id: string
  title: string
  category: string
  serviceMode: ServiceView["serviceMode"]
  area: string
  startingPrice: number
  currency: string
  image: string
  summary: string
  description: string[]
  estimatedDuration: string | null
  availabilityLabel: string | null
  available: boolean
  technicianName: string
  technician: TechnicianProfile | null
  technicianInitials: string
  included: string[]
  repairInformation: ServiceRepairInformation[]
}

export function getInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return initials || "FM"
}

export function formatServicePrice(price: number): string {
  return formatUsdPrice(price)
}

export function toServiceDetailView(service: ServiceView): ServiceDetailView {
  const description = service.description?.trim()

  return {
    id: service.id,
    title: service.title,
    category: service.category,
    serviceMode: service.serviceMode,
    area: service.area,
    startingPrice: service.startingPrice,
    currency: service.currency ?? "USD",
    image: getServiceImageSrc(service.image),
    summary: service.summary?.trim() || "",
    description: description ? description.split(/\n\s*\n/) : [],
    estimatedDuration: service.estimatedDuration?.trim() || null,
    availabilityLabel: service.availabilityLabel?.trim() || null,
    available: service.available,
    technicianName: service.technician?.name || service.technicianName,
    technician: service.technician ?? null,
    technicianInitials: getInitials(service.technician?.name || service.technicianName),
    included: service.included ?? [],
    repairInformation: service.repairInformation ?? [],
  }
}
