import type { ApiResult } from "./client"
import { fetchServices } from "./services"
import type { Category } from "./types"

export type CategoryQuery = {
  featured?: boolean
  limit?: number
}

export async function fetchCategories(
  query: CategoryQuery = {}
): Promise<ApiResult<Category[]>> {
  const result = await fetchServices({ limit: 100 })

  if (!result.ok) return result

  const seen = new Set<string>()
  const categories: Category[] = []

  for (const service of result.data) {
    const name = service.category.trim()
    if (!name) continue

    const key = name.toLowerCase()
    if (seen.has(key)) continue

    seen.add(key)
    categories.push({ id: name, name })
  }

  const limit = query.limit && query.limit > 0 ? query.limit : categories.length

  return { ok: true, data: categories.slice(0, limit) }
}
