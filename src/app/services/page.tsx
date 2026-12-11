import { Suspense } from "react"

import { fetchCategories } from "@/lib/api/categories"
import { fetchServices } from "@/lib/api/services"
import type { PaginatedMeta } from "@/lib/api/types"
import { ServicesMarketplace } from "@/components/services/services-marketplace"
import { ServicesPageHeader } from "@/components/services/services-page-header"
import { ServicesGridSkeleton } from "@/components/services/services-grid-skeleton"
import {
  parseServiceQuery,
  servicesPageSize,
  toServiceListQuery,
} from "@/lib/services-filters"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function MarketplaceFallback() {
  return (
    <section className="section-y pt-8 sm:pt-10 lg:pt-12" aria-busy="true">
      <div className="container-page">
        <div className="rounded-2xl border border-border/70 bg-white/80 p-4 shadow-sm sm:p-5 lg:p-6">
          <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,1fr))_auto]">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-11 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </div>
        <div className="mt-8 h-5 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-6">
          <ServicesGridSkeleton />
        </div>
      </div>
    </section>
  )
}

async function MarketplaceContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const query = parseServiceQuery(params)

  const [serviceResult, categoryResult] = await Promise.all([
    fetchServices({ ...toServiceListQuery(query), limit: servicesPageSize }),
    fetchCategories({ limit: 50 }),
  ])
  const pagination: PaginatedMeta | null = serviceResult.ok
    ? {
        page: serviceResult.meta?.page ?? query.page,
        limit: serviceResult.meta?.limit ?? servicesPageSize,
        total: serviceResult.meta?.total ?? serviceResult.data.length,
        hasMore: serviceResult.meta?.hasMore ?? false,
      }
    : null

  return (
    <ServicesMarketplace
      query={query}
      services={serviceResult.ok ? serviceResult.data : []}
      categories={categoryResult.ok ? categoryResult.data : []}
      pagination={pagination}
      categoriesAvailable={categoryResult.ok}
      error={serviceResult.ok ? null : serviceResult.error}
    />
  )
}

export default function ServicesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <ServicesPageHeader />
      <Suspense fallback={<MarketplaceFallback />}>
        <MarketplaceContent searchParams={searchParams} />
      </Suspense>
    </>
  )
}
