import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div>
      <Skeleton className="h-8 w-32 mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            <Skeleton className="aspect-[4/5] mb-3" />
            <Skeleton className="h-3.5 w-4/5 mb-2" />
            <Skeleton className="h-3.5 w-1/3 mb-3" />
            <Skeleton className="h-9 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
