import { Suspense, type ReactNode } from "react"

import {
  CategoriesSkeleton,
  StatsSkeleton,
  TestimonialsSkeleton,
} from "@/components/home/home-data-skeleton"
import { FeaturedServices } from "@/components/home/featured-services"
import { FinalCta } from "@/components/home/final-cta"
import { Hero } from "@/components/home/hero"
import { HowItWorks } from "@/components/home/how-it-works"
import { PopularCategories } from "@/components/home/popular-categories"
import { Testimonials } from "@/components/home/testimonials"
import { TrustStats } from "@/components/home/trust-stats"
import { WhyChooseFixMate } from "@/components/home/why-choose-fixmate"
import { ServicesGridSkeleton } from "@/components/services/services-grid-skeleton"

function DataFallback({ children }: { children: ReactNode }) {
  return <div className="container-page py-14 sm:py-20">{children}</div>
}

export default function Home() {
  return (
    <>
      <Hero />

      <Suspense fallback={<DataFallback><StatsSkeleton /></DataFallback>}>
        <TrustStats />
      </Suspense>

      <Suspense fallback={<DataFallback><CategoriesSkeleton /></DataFallback>}>
        <PopularCategories />
      </Suspense>

      <Suspense
        fallback={
          <div className="section-y scroll-mt-24 bg-surface-muted/40">
            <DataFallback><ServicesGridSkeleton /></DataFallback>
          </div>
        }
      >
        <FeaturedServices />
      </Suspense>

      <HowItWorks />
      <WhyChooseFixMate />

      <Suspense fallback={<DataFallback><TestimonialsSkeleton /></DataFallback>}>
        <Testimonials />
      </Suspense>

      <FinalCta />
    </>
  )
}
