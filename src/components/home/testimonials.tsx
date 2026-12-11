import { Star } from "lucide-react"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { fetchTestimonials } from "@/lib/api/site"
import type { Testimonial } from "@/lib/api/types"
import { getInitials } from "@/lib/service-details"
import { cn } from "@/lib/utils"

import { Reveal, Stagger, StaggerItem } from "./motion"
import { SectionHeading } from "./section-heading"

function displayRating(rating: number): number {
  if (!Number.isFinite(rating)) return 0
  return Math.max(0, Math.min(5, Math.round(rating)))
}

function subtitle(testimonial: Testimonial): string {
  return [testimonial.role, testimonial.location].filter(Boolean).join(" • ")
}

export async function Testimonials() {
  const result = await fetchTestimonials()

  return (
    <section id="testimonials" className="section-y scroll-mt-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Testimonials"
            title="What customers say about FixMate"
            description="Approved reviews from real completed FixMate bookings."
            align="center"
          />
        </Reveal>

        {!result.ok ? (
          <ApiStatePanel
            className="mt-10"
            tone={result.error.code === "API_URL_MISSING" ? "unavailable" : "error"}
            title="Testimonials unavailable"
            description={result.error.message}
          />
        ) : result.data.length === 0 ? (
          <ApiStatePanel
            className="mt-10"
            tone="empty"
            title="No testimonials yet"
            description="Approved customer reviews will appear here after completed bookings are reviewed."
          />
        ) : (
          <Stagger className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3" delayChildren={0.06}>
            {result.data.map((testimonial) => {
              const rating = displayRating(testimonial.rating)

              return (
                <StaggerItem key={testimonial.id}>
                  <Card className="h-full border-border/70 bg-card py-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5">
                    <CardContent className="flex h-full flex-col p-6">
                      <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={`${testimonial.id}-star-${index}`}
                            className={cn(
                              "size-4",
                              index < rating
                                ? "fill-primary text-primary"
                                : "fill-muted text-muted"
                            )}
                          />
                        ))}
                      </div>
                      <p className="mt-4 flex-1 text-sm leading-7 text-muted-foreground">
                        &ldquo;{testimonial.review}&rdquo;
                      </p>
                      <div className="mt-6 flex items-center gap-3 border-t border-border/70 pt-4">
                        <Avatar>
                          <AvatarFallback className="bg-mint font-semibold text-primary">
                            {testimonial.initials || getInitials(testimonial.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate font-heading text-sm font-bold text-foreground">
                            {testimonial.name}
                          </p>
                          {subtitle(testimonial) ? (
                            <p className="truncate text-xs text-muted-foreground">
                              {subtitle(testimonial)}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </StaggerItem>
              )
            })}
          </Stagger>
        )}
      </div>
    </section>
  )
}
