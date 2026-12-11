import { Skeleton } from "@/components/ui/skeleton"

export function ServiceDetailsSkeleton() {
  return (
    <div aria-busy="true">
      <section className="border-b border-border/60 bg-gradient-to-b from-white to-background">
        <div className="container-page py-10 sm:py-12 lg:py-14">
          <Skeleton className="h-4 w-64" />
          <Skeleton className="mt-6 h-9 w-44 rounded-full" />
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.8fr)]">
            <div className="overflow-hidden rounded-3xl border border-border/70 bg-card">
              <Skeleton className="aspect-[16/10] w-full rounded-none sm:aspect-[16/9]" />
              <div className="space-y-4 p-6 sm:p-8">
                <Skeleton className="h-6 w-32 rounded-full" />
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="grid gap-3 pt-3 sm:grid-cols-2">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Skeleton key={index} className="h-16 rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
            <Skeleton className="h-[420px] rounded-2xl" />
          </div>
        </div>
      </section>
      <section className="container-page py-14 sm:py-20 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.8fr)]">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </section>
    </div>
  )
}
