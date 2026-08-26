import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { EditorialFrame } from "@/components/layout/motif";

const byStyle = [
  { label: "Bridal", href: "/collections/lehengas?style=bridal", tone: "bright" as const, image: "/media/products/red-bridal-lehenga.jpg" },
  { label: "Bridesmaid", href: "/collections/lehengas?style=bridesmaid", tone: "wine" as const, image: "/media/occasion/pastel-lehenga.webp" },
  { label: "Sangeet", href: "/collections/lehengas?style=sangeet", tone: "ink" as const, image: "/media/products/crimson-dancing-lehenga.jpg" },
  { label: "Mehendi", href: "/collections/lehengas?style=mehendi", tone: "bright" as const, image: "/media/gallery/runway-peacock-lehenga.jpg" },
];

export function LehengasMegaMenu() {
  return (
    <div className="absolute left-1/2 top-full hidden w-[26rem] -translate-x-1/2 bg-shell border border-ink/10 shadow-[0_16px_40px_-16px_rgba(36,26,25,0.25)] group-hover:block">
      <div className="grid grid-cols-[1fr_0.9fr] gap-8 px-9 py-9">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-gold-ink mb-5">
            Categories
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
        <EditorialFrame
          src="/media/categories/lehengas-banner.webp"
          alt="Lehengas, styled"
          tone="ink"
          className="aspect-[3/4] hidden lg:block"
        />
      </div>
      <div className="border-t border-ink/10 px-9 py-4">
        <Link
          href="/collections/lehengas"
          className="group/link inline-flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-wine-600 hover:text-wine-800 transition-colors"
        >
          View All Lehengas
          <ArrowRight
            size={ICON_SIZE.xs}
            className="transition-transform duration-300 group-hover/link:translate-x-1"
          />
        </Link>
      </div>
    </div>
  );
}
