import {
  isServiceSort,
  type ServiceListQuery,
  type ServiceSort,
} from "@/lib/api/types"

export type ServiceQuery = {
  q: string
  category: string | null
  location: string
  minPrice: number | null
  maxPrice: number | null
  sort: ServiceSort
  page: number
}

export type ServiceQueryParams =
  | Record<string, string | string[] | undefined>
  | URLSearchParams

export const servicesPageSize = 9

export const defaultServiceQuery: ServiceQuery = {
  q: "",
  category: null,
  location: "",
  minPrice: null,
  maxPrice: null,
  sort: "newest",
  page: 1,
}

function readParam(params: ServiceQueryParams, key: string): string | null {
  if (params instanceof URLSearchParams) {
    return params.get(key)
  }

  const value = params[key]

  if (Array.isArray(value)) {
    return value[0] ?? null
  }

  return typeof value === "string" ? value : null
}

function parseNonNegativeNumber(value: string | null): number | null {
  if (value === null) return null

  const trimmed = value.trim()
  if (!trimmed) return null

  const number = Number(trimmed)
  return Number.isFinite(number) && number >= 0 ? number : null
}

function parsePage(value: string | null): number {
  if (value === null) return 1

  const page = Number.parseInt(value.trim(), 10)
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

export function parseServiceQuery(params: ServiceQueryParams): ServiceQuery {
  const category = readParam(params, "category")?.trim() ?? ""
  const sort = readParam(params, "sort")

  return {
    q: readParam(params, "q")?.trim() ?? "",
    category: category.length > 0 ? category : null,
    location: readParam(params, "location")?.trim() ?? "",
    minPrice: parseNonNegativeNumber(readParam(params, "minPrice")),
    maxPrice: parseNonNegativeNumber(readParam(params, "maxPrice")),
    sort: sort && isServiceSort(sort) ? sort : "newest",
    page: parsePage(readParam(params, "page")),
  }
}

export function serviceQueryToSearchParams(query: ServiceQuery): URLSearchParams {
  const params = new URLSearchParams()

  if (query.q.trim()) params.set("q", query.q.trim())
  if (query.category) params.set("category", query.category)
  if (query.location.trim()) params.set("location", query.location.trim())
  if (query.minPrice !== null) params.set("minPrice", String(query.minPrice))
  if (query.maxPrice !== null) params.set("maxPrice", String(query.maxPrice))
  if (query.sort !== "newest") params.set("sort", query.sort)
  if (query.page > 1) params.set("page", String(query.page))

  return params
}

export function hasActiveServiceQuery(query: ServiceQuery): boolean {
  return (
    query.q.trim().length > 0 ||
    query.category !== null ||
    query.location.trim().length > 0 ||
    query.minPrice !== null ||
    query.maxPrice !== null ||
    query.sort !== "newest"
  )
}

export function toServiceListQuery(query: ServiceQuery): ServiceListQuery {
  return {
    q: query.q,
    category: query.category,
    location: query.location.trim() || null,
    minPrice: query.minPrice ?? undefined,
    maxPrice: query.maxPrice ?? undefined,
    sort: query.sort,
    page: query.page,
  }
}
