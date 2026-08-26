import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { EditorialFrame } from "@/components/layout/motif";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

export interface OccasionCard {
  label: string;
  href: string;
  tone: "wine" | "bright" | "ink";
  /** Optional second line under the label — kept short. */
  sub?: string;
  image?: string;
}

/**
 * Shared "large image-led card grid" pattern behind Shop as a Bride,
 * Shop as a Wedding Attendee, Shop by Look and Shop by Function
 * (brief §11–14) — one reusable component with different copy/cards/
 * background per instantiation, per brief §41's "keep reusable
 * components where possible". Every card is real fashion photography
 * (or, until that's dropped in, the bright art-directed placeholder)
 * — never a small icon tile — with a magenta accent + gold line and a
 * soft zoom on hover.
 */
export function OccasionShop({
  eyebrow,
  title,
  subtitle,
  cards,
  tinted = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  cards: OccasionCard[];
  /** Alternate ivory/cream background band, for visual rhythm between sections. */
  tinted?: boolean;
}) {
  return (
    <section className={cn(tinted ? "bg-shell-deep" : "bg-shell")}>
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <Reveal className="max-w-xl mb-10 md:mb-12">
          <p className="sagar-eyebrow text-wine-800 mb-2">{eyebrow}</p>
          <h2 className="font-[family-name:var(--font-display)] text-display-lg md:text-display-xl md:font-light text-ink text-balance mb-3">
            {title}
          </h2>
          {subtitle && (
            <p className="text-ink-soft leading-relaxed">{subtitle}</p>
          )}
        </Reveal>

        {/* Mobile: horizontal scroll rail (brief §34) */}
        <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-4 px-4 snap-x snap-mandatory md:hidden">
          {cards.map((card) => (
            <Card key={card.label} card={card} className="w-[62vw] sm:w-[40vw] shrink-0 snap-start" />
          ))}
        </div>

        {/* Desktop: even grid, 2–4 columns depending on card count */}
        <Reveal delay={0.08} className="hidden md:block">
          <div
            className={cn(
              "grid gap-6",
              cards.length >= 6
                ? "grid-cols-3 lg:grid-cols-6"
                : cards.length === 4
                  ? "grid-cols-4"
                  : "grid-cols-3"
            )}
          >
            {cards.map((card) => (
              <Card key={card.label} card={card} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Card({ card, className }: { card: OccasionCard; className?: string }) {
  return (
    <Link
      href={card.href}
      className={cn("group relative block aspect-[3/4] overflow-hidden", className)}
    >
      <EditorialFrame
        src={card.image}
        alt={card.label}
        tone={card.tone}
        sizes="(min-width: 768px) 25vw, 60vw"
        className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05]"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
      </EditorialFrame>

      {/* Gold line + magenta accent — appears on hover per brief §11 */}
      <span className="pointer-events-none absolute left-5 right-5 bottom-14 h-px bg-gold-100 scale-x-0 origin-left transition-transform duration-500 group-hover:scale-x-100" />

      <span className="pointer-events-none absolute inset-x-5 bottom-5 flex items-end justify-between">
        <span>
          <span className="block font-[family-name:var(--font-display)] italic text-lg md:text-xl text-white transition-transform duration-300 group-hover:-translate-y-0.5">
            {card.label}
          </span>
          {card.sub && (
            <span className="block text-[11px] tracking-[0.15em] uppercase text-white/70 mt-1">
              {card.sub}
            </span>
          )}
        </span>
        <ArrowRight
          size={ICON_SIZE.sm}
          className="text-white/90 transition-transform duration-300 group-hover:translate-x-1"
        />
      </span>
    </Link>
  );
}
