import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import { ICON_SIZE } from "@/lib/design-tokens";

function InstagramIcon({ size = ICON_SIZE.sm, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const posts: { id: string; src: string; span?: string }[] = [
  { id: "1", src: "/media/gallery/runway-coral-lehenga.jpg" },
  { id: "2", src: "/media/gallery/runway-crimson-veil.jpg" },
  { id: "3", src: "/media/gallery/runway-vermilion-bridal.jpg", span: "row-span-2" },
  { id: "4", src: "/media/gallery/runway-peacock-lehenga.jpg" },
  { id: "5", src: "/media/gallery/runway-champagne-saree.jpg" },
  { id: "6", src: "/media/gallery/runway-yellow-saree.jpg" },
];

export function ShopFromInstagram() {
  return (
    <section className="bg-shell">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <Reveal className="flex flex-col items-center text-center mb-10 md:mb-12">
          <p className="sagar-eyebrow text-wine-800 mb-2">Shop From Instagram</p>
          <h2 className="font-[family-name:var(--font-display)] text-display-lg md:text-display-xl md:font-light text-ink mb-4">
            @sagar_777official
          </h2>
          <a
            href="https://www.instagram.com/sagar_777official?igsh=MXI1dmNjZDBkdTQyMA=="
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 text-sm tracking-[0.08em] uppercase text-wine-600 hover:text-wine-800 transition-colors"
          >
            <InstagramIcon size={ICON_SIZE.sm} />
            Follow @sagar_777official
          </a>
        </Reveal>

        {/* Mobile: 2-column grid */}
        <div className="grid grid-cols-2 gap-2 md:hidden">
          {posts.slice(0, 6).map((post) => (
            <Tile key={post.id} post={post} className="aspect-square" />
          ))}
        </div>

        {/* Desktop: editorial mosaic with varied aspect ratios */}
        <Reveal delay={0.08} className="hidden md:block">
          <div className="grid grid-cols-3 auto-rows-[200px] gap-3">
            {posts.map((post) => (
              <Tile key={post.id} post={post} className={cn(post.span)} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Tile({
  post,
  className,
}: {
  post: { id: string; src: string };
  className?: string;
}) {
  return (
    <a
      href="https://www.instagram.com/sagar_777official?igsh=MXI1dmNjZDBkdTQyMA=="
      target="_blank"
      rel="noopener noreferrer"
      className={cn("group relative block overflow-hidden", className)}
    >
      <Image
        src={post.src}
        alt="SAGAR777 on Instagram"
        fill
        sizes="(min-width: 768px) 33vw, 50vw"
        className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"
      />
      <div className="absolute inset-0 bg-ink/0 transition-colors duration-300 group-hover:bg-ink/20 flex items-center justify-center">
        <InstagramIcon
          size={ICON_SIZE.lg}
          className="text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 drop-shadow-lg"
        />
      </div>
    </a>
  );
}
