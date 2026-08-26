import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-shell flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 md:px-8 py-10 md:py-16">
        <Skeleton className="h-8 w-48 mb-10" />
        <div className="grid md:grid-cols-[1fr_360px] gap-10 md:gap-14">
          <div>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-4 md:gap-5 py-6 border-b border-ink/10">
                <Skeleton className="w-20 h-24 md:w-28 md:h-32 shrink-0" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-9 w-24 mt-6" />
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="h-80" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
