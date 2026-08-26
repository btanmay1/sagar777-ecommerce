import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { EditorialFrame } from "@/components/layout/motif";

const byStyle = [
  { label: "Straight Suits", href: "/collections/suits?style=straight", tone: "bright" as const, image: "/media/products/fuchsia-anarkali.webp" },
  { label: "Anarkali", href: "/collections/suits?style=anarkali", tone: "wine" as const, image: "/media/categories/gowns-banner.webp" },
  { label: "Sharara", href: "/collections/suits?style=sharara", tone: "ink" as const, image: "/media/hero/hero-festive-yellow.jpg" },
  { label: "Indo-Western", href: "/collections/suits?style=indo-western", tone: "bright" as const, image: "/media/products/mustard-gown.webp" },
];

const byOccasion = [
  { label: "Wedding", href: "/collections/suits?occasion=wedding", tone: "wine" as const, image: "/media/occasion/wedding.jpg" },
  { label: "Festive", href: "/collections/suits?occasion=festive", tone: "bright" as const, image: "/media/editorial/festive-joy.jpg" },
  { label: "Party", href: "/collections/suits?occasion=party", tone: "ink" as const, image: "/media/products/skyblue-gown.webp" },
  { label: "Everyday", href: "/collections/suits?occasion=everyday", tone: "bright" as const, image: "/media/categories/suits-banner.webp" },
];

export function SuitsMegaMenu() {
  return (
    <div className="absolute left-1/2 top-full hidden w-[36rem] -translate-x-1/2 bg-shell border border-ink/10 shadow-[0_16px_40px_-16px_rgba(36,26,25,0.25)] group-hover:block">
      <div className="grid grid-cols-[1fr_1fr_0.9fr] gap-8 px-9 py-9">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-gold-ink mb-5">
            Shop by Style
          </p>
          <ul className="space-y-2.5">
            {byStyle.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="group/item flex items-center gap-3 text-sm text-ink-soft hover:text-wine-600 transition-colors"
                >
                  <EditorialFrame
                    src={item.image}
                    alt={`${item.label} category`}
                    tone={item.tone}
                    className="h-12 w-10 shrink-0"
                  />
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-gold-ink mb-5">
            Shop by Occasion
          </p>
          <ul className="space-y-2.5">
            {byOccasion.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="group/item flex items-center gap-3 text-sm text-ink-soft hover:text-wine-600 transition-colors"
                >
                  <EditorialFrame
                    src={item.image}
                    alt={`${item.label} occasion`}
                    tone={item.tone}
                    className="h-12 w-10 shrink-0"
                  />
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <EditorialFrame
          src="/media/categories/suits-banner.webp"
          alt="Suits, styled"
          tone="ink"
          className="aspect-[3/4] hidden lg:block"
        />
      </div>
      <div className="border-t border-ink/10 px-9 py-4">
        <Link
          href="/collections/suits"
          className="group/link inline-flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-wine-600 hover:text-wine-800 transition-colors"
        >
          View All Suits
          <ArrowRight
            size={ICON_SIZE.xs}
            className="transition-transform duration-300 group-hover/link:translate-x-1"
          />
        </Link>
      </div>
    </div>
  );
}
