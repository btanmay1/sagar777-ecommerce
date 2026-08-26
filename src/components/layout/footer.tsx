import Link from "next/link";
import { LogoLarge } from "@/components/brand/logo";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "Sarees", href: "/collections/sarees" },
      { label: "Suits", href: "/collections/suits" },
      { label: "Lehengas", href: "/collections/lehengas" },
      { label: "Anarkalis", href: "/collections/anarkalis" },
      { label: "Sale", href: "/collections/sale" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Size Guide", href: "/size-guide" },
      { label: "Track Order", href: "/track-order" },
      { label: "Shipping & Delivery", href: "/shipping-delivery" },
      { label: "Returns & Exchange", href: "/returns" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
];

export function Footer() {
  return (
    <footer
      className="relative overflow-hidden text-shell"
      style={{ background: "var(--surface-wine-cinematic)" }}
    >
      <div
        className="sagar-glow left-[10%] top-[-30%] h-[80%] w-[50%] opacity-40"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 md:px-8 pt-16 md:pt-24 pb-16">
        <p className="font-[family-name:var(--font-display)] italic text-3xl md:text-4xl text-shell mb-14 md:mb-20 text-balance max-w-lg">
          Dress for the moment.
        </p>

        <div className="sagar-gold-rule mb-14 md:mb-16" />

        <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
          <div className="col-span-2">
            <Link href="/" className="inline-block mb-6">
              <LogoLarge />
            </Link>
            <p className="text-sm text-shell/60 leading-relaxed max-w-xs">
              A unit of M/S Sagar Sarees. Premium women&apos;s ethnic wear from Meerut,
              Uttar Pradesh — sarees, suits, lehengas and anarkalis.
            </p>
            <div className="mt-5 text-sm text-shell/60 space-y-1">
              <p>88-90, Patel Puri, Sadar, Meerut, Uttar Pradesh, 250001</p>
              <p>+91 99174 55777</p>
              <p>info@sagar777.in</p>
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-xs tracking-widest uppercase text-gold-100/70 mb-4">
                {col.title}
              </p>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-shell/80 hover:text-gold-100 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-6 border-t border-shell/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-shell/40">
            © {new Date().getFullYear()} SAGAR777. All rights reserved.
          </p>
          <a
            href="https://www.instagram.com/sagar_777official?igsh=MXI1dmNjZDBkdTQyMA=="
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-shell/50 hover:text-gold-100 transition-colors"
          >
            @sagar_777official
          </a>
        </div>
      </div>
    </footer>
  );
}
