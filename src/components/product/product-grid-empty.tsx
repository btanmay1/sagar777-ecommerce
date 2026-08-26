import Link from "next/link";
import { Button } from "@/components/ui/button";

export function ProductGridEmpty({
  heading = "Nothing here — yet.",
  message = "We're curating the next edit. Explore our latest arrivals instead.",
  ctaLabel = "Explore New Arrivals",
  ctaHref = "/collections/new-arrivals",
}: {
  heading?: string;
  message?: string;
  ctaLabel?: string | null;
  ctaHref?: string;
}) {
  return (
    <div className="border border-ink/10 bg-white/40 py-20 px-6 text-center">
      <p className="font-[family-name:var(--font-display)] text-xl text-ink mb-2">
        {heading}
      </p>
      <p className="text-sm text-ink-soft max-w-sm mx-auto leading-relaxed mb-7">
        {message}
      </p>
      {ctaLabel && (
        <Button asChild variant="outline">
          <Link href={ctaHref}>{ctaLabel}</Link>
        </Button>
      )}
    </div>
  );
}
