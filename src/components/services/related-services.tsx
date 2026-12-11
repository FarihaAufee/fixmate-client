import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { MarketplaceServiceCard } from "@/components/services/marketplace-service-card"
import { SectionHeading } from "@/components/home/section-heading"
import { Reveal, Stagger, StaggerItem } from "@/components/home/motion"
import { buttonVariants } from "@/components/ui/button"
import { fetchRelatedServices } from "@/lib/api/services"
import { cn } from "@/lib/utils"

export async function RelatedServices({ serviceId }: { serviceId: string }) {
  const result = await fetchRelatedServices(serviceId, 3)

  return (
    <section className="section-y border-t border-border/60 bg-surface-muted/30 py-14 sm:py-20 lg:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Keep exploring"
            title="Related services"
            description="Similar services supplied by the connected API."
            actions={
              <Link
                href="/services"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-full border-primary/15 bg-white px-5 text-sm"
                )}
              >
                View all services
                <ArrowRight className="size-4" />
              </Link>
            }
          />
        </Reveal>

        {!result.ok ? (
          <ApiStatePanel
            className="mt-10"
            tone={result.error.code === "API_URL_MISSING" ? "unavailable" : "error"}
            title="Related services unavailable"
            description={result.error.message}
          />
        ) : result.data.length === 0 ? (
          <ApiStatePanel
            className="mt-10"
            tone="empty"
            title="No related services"
            description="Browse the marketplace to explore all available services."
          />
        ) : (
          <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" delayChildren={0.05}>
            {result.data.map((service) => (
              <StaggerItem key={service.id} className="h-full">
                <MarketplaceServiceCard service={service} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  )
}
