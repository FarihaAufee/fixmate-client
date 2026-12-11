import { apiClient, invalidResponse, isRecord, type ApiResult } from "./client"
import { apiPaths } from "./endpoints"
import {
  serviceApprovalStatuses,
  type Service,
  type ServiceApprovalStatus,
  type ServiceListQuery,
  type ServiceView,
} from "./types"

function isService(value: unknown): value is Service {
  if (!isRecord(value)) return false

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.category === "string" &&
    typeof value.description === "string" &&
    typeof value.image === "string" &&
    typeof value.basePrice === "number" &&
    typeof value.estimatedDuration === "string" &&
    typeof value.serviceMode === "string" &&
    typeof value.serviceArea === "string" &&
    typeof value.technicianName === "string" &&
    typeof value.isAvailable === "boolean" &&
    typeof value.approvalStatus === "string" &&
    (serviceApprovalStatuses as readonly string[]).includes(value.approvalStatus)
  )
}

export function toServiceView(service: Service): ServiceView {
  return {
    id: service.id,
    title: service.title,
    summary: null,
    description: service.description,
    category: service.category,
    serviceMode: service.serviceMode,
    area: service.serviceArea,
    startingPrice: service.basePrice,
    currency: "USD",
    image: service.image,
    estimatedDuration: service.estimatedDuration,
    availabilityLabel: service.isAvailable ? "Available" : "Not available",
    available: service.isAvailable,
    status: service.approvalStatus,
    technicianName: service.technicianName,
    technician: null,
    included: [],
    repairInformation: [],
    createdAt: service.createdAt,
  }
}

export async function fetchServices(
  query: ServiceListQuery = {}
): Promise<ApiResult<ServiceView[]>> {
  const result = await apiClient.get<unknown>(apiPaths.services, { query })

  if (!result.ok) return result

  if (!Array.isArray(result.data) || !result.data.every(isService)) {
    return invalidResponse("The services response did not match the expected format.")
  }

  const data = result.data.map(toServiceView)

  return result.meta
    ? { ok: true, data, meta: result.meta }
    : { ok: true, data }
}

export type ServiceCreateInput = {
  title: string
  category: string
  description: string
  image: string
  basePrice: number
  estimatedDuration: string
  serviceMode: string
  serviceArea: string
}

export type ServiceUpdateInput = Partial<ServiceCreateInput> & {
  isAvailable?: boolean
}

async function readServiceResult(result: ApiResult<unknown>): Promise<ApiResult<Service>> {
  if (!result.ok) return result

  if (!isService(result.data)) {
    return invalidResponse("The service response did not match the expected format.")
  }

  return { ok: true, data: result.data }
}

export async function fetchMyServices(): Promise<ApiResult<ServiceView[]>> {
  const result = await apiClient.get<unknown>(apiPaths.myServices)

  if (!result.ok) return result

  if (!Array.isArray(result.data) || !result.data.every(isService)) {
    return invalidResponse("The services response did not match the expected format.")
  }

  const data = result.data.map(toServiceView)

  return result.meta
    ? { ok: true, data, meta: result.meta }
    : { ok: true, data }
}

export async function createService(
  input: ServiceCreateInput
): Promise<ApiResult<Service>> {
  return readServiceResult(await apiClient.post<unknown>(apiPaths.services, input))
}

export async function updateService(
  id: string,
  input: ServiceUpdateInput
): Promise<ApiResult<Service>> {
  if (!id.trim()) {
    return invalidResponse("A service ID is required.")
  }

  return readServiceResult(
    await apiClient.patch<unknown>(apiPaths.service(id), input)
  )
}

export async function deleteService(id: string): Promise<ApiResult<void>> {
  if (!id.trim()) {
    return invalidResponse("A service ID is required.")
  }

  const result = await apiClient.delete<unknown>(apiPaths.service(id))

  if (!result.ok) return result

  return { ok: true, data: undefined }
}

export async function fetchServiceById(id: string): Promise<ApiResult<ServiceView>> {
  if (!id.trim()) {
    return invalidResponse("A service ID is required.")
  }

  const result = await apiClient.get<unknown>(apiPaths.service(id))

  if (!result.ok) return result

  if (!isService(result.data)) {
    return invalidResponse("The service response did not match the expected format.")
  }

  const data = toServiceView(result.data)

  return result.meta
    ? { ok: true, data, meta: result.meta }
    : { ok: true, data }
}

export async function fetchRelatedServices(
  id: string,
  limit = 3
): Promise<ApiResult<ServiceView[]>> {
  const current = await fetchServiceById(id)

  if (!current.ok) return current

  const result = await fetchServices({
    category: current.data.category,
    limit: Math.max(limit + 1, 1),
  })

  if (!result.ok) return result

  const data = result.data.filter((service) => service.id !== id).slice(0, limit)

  return result.meta
    ? { ok: true, data, meta: result.meta }
    : { ok: true, data }
}

export function fetchLatestServices(limit = 6): Promise<ApiResult<ServiceView[]>> {
  return fetchServices({ sort: "newest", limit })
}

export type AdminServiceListQuery = {
  status?: ServiceApprovalStatus
  page?: number
  limit?: number
}

export async function fetchAdminServices(
  query: AdminServiceListQuery = {}
): Promise<ApiResult<ServiceView[]>> {
  const result = await apiClient.get<unknown>(apiPaths.adminServices, { query })

  if (!result.ok) return result

  if (!Array.isArray(result.data) || !result.data.every(isService)) {
    return invalidResponse("The services response did not match the expected format.")
  }

  const data = result.data.map(toServiceView)

  return result.meta
    ? { ok: true, data, meta: result.meta }
    : { ok: true, data }
}

export async function approveAdminService(id: string): Promise<ApiResult<Service>> {
  if (!id.trim()) {
    return invalidResponse("A service ID is required.")
  }

  return readServiceResult(
    await apiClient.patch<unknown>(apiPaths.approveService(id))
  )
}

export async function rejectAdminService(id: string): Promise<ApiResult<Service>> {
  if (!id.trim()) {
    return invalidResponse("A service ID is required.")
  }

  return readServiceResult(
    await apiClient.patch<unknown>(apiPaths.rejectService(id))
  )
}
