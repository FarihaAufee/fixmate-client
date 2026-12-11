import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { Reveal } from "@/components/home/motion"
import { RelatedServices } from "@/components/services/related-services"
import { ServiceBookingPanel } from "@/components/services/service-booking-panel"
import {
  BackToServicesLink,
  ServiceDescription,
  ServiceDetailsBreadcrumb,
  ServiceOverview,
  TechnicianCard,
} from "@/components/services/service-details-sections"
import { ServiceDetailsSkeleton } from "@/components/services/service-details-skeleton"
import { ServicesGridSkeleton } from "@/components/services/services-grid-skeleton"
import { fetchServiceById } from "@/lib/api/services"
import { toServiceDetailView } from "@/lib/service-details"

type ServiceDetailsPageProps = {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = {
  title: "Service details",
  description: "Service details supplied by the FixMate API.",
}

function RelatedServicesFallback() {
  return (
    <section className="section-y border-t border-border/60 bg-surface-muted/30 py-14 sm:py-20 lg:py-24">
      <div className="container-page">
        <div className="h-6 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-10">
          <ServicesGridSkeleton />
        </div>
      </div>
    </section>
  )
}

async function ServiceDetailsContent({ params }: ServiceDetailsPageProps) {
  const { id } = await params
  if (!id.trim()) notFound()

  const result = await fetchServiceById(id)

  if (!result.ok) {
    const isNotFound =
      result.error.status === 404 ||
      result.error.code === "NOT_FOUND" ||
      result.error.code === "SERVICE_NOT_FOUND"
    const isInvalidId =
      result.error.status === 400 && /invalid service id/i.test(result.error.message)

    if (isNotFound || isInvalidId) {
      notFound()
    }

    return (
      <section className="container-page py-14 sm:py-20 lg:py-28">
        <ServiceDetailsBreadcrumb />
        <ApiStatePanel
          className="mt-10"
          tone={result.error.code === "API_URL_MISSING" ? "unavailable" : "error"}
          title="Service details unavailable"
          description={result.error.message}
          action={
            <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
              <RetryButton />
              <BackToServicesLink />
            </div>
          }
        />
      </section>
    )
  }

  const detail = toServiceDetailView(result.data)

  return (
    <>
      <section className="border-b border-border/60 bg-gradient-to-b from-white to-background">
        <div className="container-page py-10 sm:py-12 lg:py-14">
          <ServiceDetailsBreadcrumb />

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <BackToServicesLink />
            <p className="text-xs font-medium text-muted-foreground">
              Live service details
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.8fr)] lg:items-start">
            <Reveal>
              <ServiceOverview detail={detail} />
            </Reveal>
            <Reveal delay={0.08} className="lg:sticky lg:top-28">
              <ServiceBookingPanel detail={detail} />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.8fr)] lg:items-start">
          <Reveal>
            <ServiceDescription detail={detail} />
          </Reveal>
          <Reveal delay={0.06} className="lg:sticky lg:top-28">
            <TechnicianCard detail={detail} />
          </Reveal>
        </div>
      </section>

      <Suspense fallback={<RelatedServicesFallback />}>
        <RelatedServices serviceId={detail.id} />
      </Suspense>

      <section className="border-t border-border/60 bg-background">
        <div className="container-page flex flex-col items-start justify-between gap-4 py-10 sm:flex-row sm:items-center">
          <div>
            <p className="font-heading text-lg font-bold text-foreground">
              Want to compare more options?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse all available services and filters.
            </p>
          </div>
          <BackToServicesLink />
        </div>
      </section>
    </>
  )
}

export default function ServiceDetailsPage({ params }: ServiceDetailsPageProps) {
  return (
    <Suspense fallback={<ServiceDetailsSkeleton />}>
      <ServiceDetailsContent params={params} />
    </Suspense>
  )
}
