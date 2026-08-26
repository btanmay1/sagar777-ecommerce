import { Skeleton } from "@/components/ui/skeleton";

export function ProductGallerySkeleton() {
  return (
    <div>
      <div className="hidden md:flex gap-3">
        <div className="flex flex-col gap-2 w-16 shrink-0">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="w-16 h-20 shrink-0" />
          ))}
        </div>
        <Skeleton className="flex-1 aspect-[4/5]" />
      </div>
      <div className="md:hidden">
        <Skeleton className="aspect-[4/5] w-full" />
        <div className="flex justify-center gap-1.5 mt-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-1 w-1" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProductDetailPanelSkeleton() {
  return (
    <div>
      <Skeleton className="h-2.5 w-20 mb-3" />
      <Skeleton className="h-8 w-4/5 mb-4" />

      <div className="flex items-center gap-3 mb-1">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="h-3 w-32 mb-6" />

      <Skeleton className="h-3.5 w-full max-w-md mb-1.5" />
      <Skeleton className="h-3.5 w-3/4 max-w-md mb-6" />

      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-6 max-w-sm">
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-7 w-full" />
      </div>

      <Skeleton className="h-2.5 w-14 mb-2" />
      <div className="flex gap-2 mb-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-11" />
        ))}
      </div>

      <Skeleton className="h-2.5 w-14 mb-2" />
      <div className="flex gap-2 mb-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-14" />
        ))}
      </div>

      <Skeleton className="h-6 w-40 mb-6" />

      <div className="hidden md:flex gap-3 mb-8">
        <Skeleton className="h-[52px] flex-1" />
        <Skeleton className="h-[52px] w-16" />
      </div>

      <div className="border-t border-ink/10">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="border-b border-ink/10 py-4">
            <Skeleton className="h-2.5 w-32" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="grid md:grid-cols-2 gap-10 md:gap-16">
      <ProductGallerySkeleton />
      <ProductDetailPanelSkeleton />
    </div>
  );
}
