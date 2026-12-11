"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type KeyboardEvent,
} from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ApiError } from "@/lib/api/client"
import {
  serviceSorts,
  type Category,
  type PaginatedMeta,
  type ServiceSort,
  type ServiceView as Service,
} from "@/lib/api/types"
import {
  defaultServiceQuery,
  hasActiveServiceQuery,
  serviceQueryToSearchParams,
  servicesPageSize,
  type ServiceQuery,
} from "@/lib/services-filters"
import { bdtToUsd, usdToBdt } from "@/lib/currency"
import { cn } from "@/lib/utils"

import { MarketplaceServiceCard } from "./marketplace-service-card"
import { ServicesEmptyState } from "./services-empty-state"

const controlClassName =
  "h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

type ServicesMarketplaceProps = {
  query: ServiceQuery
  services: Service[]
  categories: Category[]
  pagination: PaginatedMeta | null
  categoriesAvailable: boolean
  error: ApiError | null
}

function DebouncedTextField({
  initialValue,
  label,
  placeholder,
  icon: Icon,
  className,
  onCommit,
}: {
  initialValue: string
  label: string
  placeholder: string
  icon: LucideIcon
  className?: string
  onCommit: (value: string) => void
}) {
  const [draft, setDraft] = useState(initialValue)
  const committedRef = useRef(initialValue)
  const onCommitRef = useRef(onCommit)

  useEffect(() => {
    onCommitRef.current = onCommit
  }, [onCommit])

  useEffect(() => {
    if (initialValue === committedRef.current) return
    committedRef.current = initialValue
    setDraft(initialValue)
  }, [initialValue])

  useEffect(() => {
    const trimmed = draft.trim()
    if (trimmed === committedRef.current) return

    const timeout = setTimeout(() => {
      committedRef.current = trimmed
      onCommitRef.current(trimmed)
    }, 350)

    return () => clearTimeout(timeout)
  }, [draft])

  return (
    <label className={cn("relative block min-w-0", className)}>
      <span className="sr-only">{label}</span>
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={placeholder}
        className="h-11 rounded-xl border-input bg-white pl-10 pr-3.5 shadow-sm"
        aria-label={label}
      />
    </label>
  )
}

function parsePriceDraft(value: string): { value: number | null; valid: boolean } {
  const trimmed = value.trim()
  if (!trimmed) return { value: null, valid: true }

  const number = Number(trimmed)
  if (!Number.isFinite(number) || number < 0) return { value: null, valid: false }

  return { value: number, valid: true }
}

function toDisplayPrice(usdValue: number | null): number | null {
  return usdValue === null ? null : usdToBdt(usdValue)
}

function PriceField({
  label,
  initialValue,
  className,
  onCommit,
}: {
  label: string
  initialValue: number | null
  className?: string
  onCommit: (value: number | null) => void
}) {
  const [draft, setDraft] = useState(
    initialValue === null ? "" : String(toDisplayPrice(initialValue))
  )
  const committedRef = useRef<number | null>(toDisplayPrice(initialValue))
  const onCommitRef = useRef(onCommit)

  useEffect(() => {
    onCommitRef.current = onCommit
  }, [onCommit])

  useEffect(() => {
    const nextDisplay = toDisplayPrice(initialValue)
    if (nextDisplay === committedRef.current) return
    committedRef.current = nextDisplay
    setDraft(nextDisplay === null ? "" : String(nextDisplay))
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      const parsed = parsePriceDraft(draft)
      if (!parsed.valid || parsed.value === committedRef.current) return
      committedRef.current = parsed.value
      onCommitRef.current(parsed.value === null ? null : bdtToUsd(parsed.value))
    }, 400)

    return () => clearTimeout(timeout)
  }, [draft])

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return
    event.preventDefault()

    const parsed = parsePriceDraft(draft)
    if (!parsed.valid) {
      const displayValue = toDisplayPrice(initialValue)
      setDraft(displayValue === null ? "" : String(displayValue))
      return
    }

    if (parsed.value === committedRef.current) return
    committedRef.current = parsed.value
    onCommit(parsed.value === null ? null : bdtToUsd(parsed.value))
  }

  const handleBlur = () => {
    const parsed = parsePriceDraft(draft)
    if (parsed.valid) return
    const displayValue = toDisplayPrice(initialValue)
    setDraft(displayValue === null ? "" : String(displayValue))
  }

  return (
    <label className={cn("relative block min-w-0", className)}>
      <span className="sr-only">{label}</span>
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
        ৳
      </span>
      <Input
        type="number"
        min={0}
        inputMode="numeric"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={label}
        className="h-11 rounded-xl border-input bg-white pl-8 pr-3.5 shadow-sm"
        aria-label={label}
      />
    </label>
  )
}

export function ServicesMarketplace({
  query,
  services,
  categories,
  pagination,
  categoriesAvailable,
  error,
}: ServicesMarketplaceProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()
  const [resetKey, setResetKey] = useState(0)
  const queryRef = useRef(query)

  useEffect(() => {
    queryRef.current = query
  }, [query])

  const navigate = useCallback(
    (next: ServiceQuery, mode: "push" | "replace", scroll = false) => {
      const params = serviceQueryToSearchParams(next)
      const search = params.toString()
      const href = search ? `${pathname}?${search}` : pathname

      startTransition(() => {
        if (mode === "push") {
          router.push(href, { scroll })
          return
        }

        router.replace(href, { scroll })
      })
    },
    [pathname, router, startTransition]
  )

  const updateFilter = useCallback(
    (patch: Partial<ServiceQuery>, mode: "push" | "replace" = "push") => {
      navigate({ ...queryRef.current, ...patch, page: 1 }, mode)
    },
    [navigate]
  )

  const commitSearch = useCallback(
    (q: string) => updateFilter({ q }),
    [updateFilter]
  )

  const commitLocation = useCallback(
    (location: string) => updateFilter({ location }),
    [updateFilter]
  )

  const commitMinPrice = useCallback(
    (minPrice: number | null) => updateFilter({ minPrice }),
    [updateFilter]
  )

  const commitMaxPrice = useCallback(
    (maxPrice: number | null) => updateFilter({ maxPrice }),
    [updateFilter]
  )

  const clearAll = useCallback(() => {
    setResetKey((value) => value + 1)
    navigate(defaultServiceQuery, "push")
  }, [navigate])

  const goToPage = useCallback(
    (page: number) => {
      const current = queryRef.current
      if (page < 1 || page === current.page) return
      navigate({ ...current, page }, "push", true)
    },
    [navigate]
  )

  const active = hasActiveServiceQuery(query)
  const currentPage = pagination?.page ?? query.page
  const pageLimit = pagination?.limit ?? servicesPageSize
  const total = pagination?.total ?? services.length
  const totalPages = pagination ? Math.max(1, Math.ceil(total / Math.max(pageLimit, 1))) : 1
  const showPagination = !error && totalPages > 1
  const canGoNext = currentPage < totalPages || Boolean(pagination?.hasMore)
  const categoryOptions =
    query.category && !categories.some((category) => category.name === query.category)
      ? [{ id: query.category, name: query.category }, ...categories]
      : categories

  return (
    <section className="section-y pt-8 sm:pt-10 lg:pt-12">
      <div className="container-page">
        <div className="rounded-2xl border border-border/70 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-5 lg:p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-medium text-foreground">
            <SlidersHorizontal className="size-4 text-primary" />
            Search &amp; filters
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <DebouncedTextField
              key={`search-${resetKey}`}
              initialValue={query.q}
              label="Search services"
              placeholder="Search by title, category or area"
              icon={Search}
              className="md:col-span-2 xl:col-span-2"
              onCommit={commitSearch}
            />

            <DebouncedTextField
              key={`location-${resetKey}`}
              initialValue={query.location}
              label="Location"
              placeholder="Filter by service area"
              icon={MapPin}
              onCommit={commitLocation}
            />

            <label className="block min-w-0">
              <span className="sr-only">Category filter</span>
              <select
                value={query.category ?? "all"}
                disabled={!categoriesAvailable && !query.category}
                onChange={(event) =>
                  updateFilter({
                    category: event.target.value === "all" ? null : event.target.value,
                  })
                }
                className={cn(controlClassName, "pr-9")}
                aria-label="Filter by category"
              >
                <option value="all">All categories</option>
                {categoriesAvailable
                  ? categoryOptions.map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))
                  : query.category
                    ? <option value={query.category}>{query.category}</option>
                    : null}
              </select>
            </label>

            <PriceField
              key={`min-price-${resetKey}`}
              label="Min price"
              initialValue={query.minPrice}
              onCommit={commitMinPrice}
            />

            <PriceField
              key={`max-price-${resetKey}`}
              label="Max price"
              initialValue={query.maxPrice}
              onCommit={commitMaxPrice}
            />

            <label className="block min-w-0">
              <span className="sr-only">Sort services</span>
              <select
                value={query.sort}
                onChange={(event) =>
                  updateFilter({ sort: event.target.value as ServiceSort })
                }
                className={cn(controlClassName, "pr-9")}
                aria-label="Sort services"
              >
                {serviceSorts.map((sort) => (
                  <option key={sort} value={sort}>
                    {sort === "newest"
                      ? "Newest"
                      : sort === "price-asc"
                        ? "Price: Low to High"
                        : "Price: High to Low"}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex md:col-span-2 xl:col-span-1">
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full rounded-xl border-primary/15 bg-white px-4 text-sm font-medium hover:bg-mint/40"
                onClick={clearAll}
                disabled={!active && query.page === 1}
              >
                <RotateCcw className="size-4" />
                Clear filters
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-foreground" aria-live="polite">
              {error
                ? "Results unavailable"
                : `${total} ${total === 1 ? "service" : "services"} found`}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {error
                ? "The connected API did not return results."
                : "Results are supplied by the connected API."}
            </p>
          </div>
          {active ? (
            <p className="text-xs text-muted-foreground">
              Filters are synced to the URL for easy sharing and reloads.
            </p>
          ) : null}
        </div>

        {isPending ? (
          <div
            className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"
            role="status"
            aria-live="polite"
          >
            <Loader2 className="size-4 animate-spin text-primary" />
            Updating services...
          </div>
        ) : null}

        <div
          id="services-results"
          className={cn(
            "mt-6 scroll-mt-28 transition-opacity",
            isPending && "opacity-60"
          )}
          aria-busy={isPending}
        >
          {error ? (
            <ApiStatePanel
              title="Services unavailable"
              description={error.message}
              tone={error.code === "API_URL_MISSING" ? "unavailable" : "error"}
              action={<RetryButton />}
            />
          ) : services.length === 0 ? (
            <ServicesEmptyState onClear={clearAll} hasActiveFilters={active} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <MarketplaceServiceCard key={service.id} service={service} />
              ))}
            </div>
          )}
        </div>

        {showPagination ? (
          <nav
            aria-label="Services pagination"
            className="mt-10 flex flex-col items-center justify-between gap-3 rounded-2xl border border-border/70 bg-white/70 p-3 shadow-sm sm:flex-row"
          >
            <p className="text-xs text-muted-foreground">
              Page {currentPage} of {totalPages} · {total}{" "}
              {total === 1 ? "service" : "services"}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1 || isPending}
                className="h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => goToPage(currentPage + 1)}
                disabled={!canGoNext || isPending}
                className="h-10 rounded-full border-primary/15 bg-white px-4 text-sm"
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </nav>
        ) : null}
      </div>
    </section>
  )
}
