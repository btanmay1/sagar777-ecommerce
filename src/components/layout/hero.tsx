"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { Magnetic } from "@/components/motion/magnetic";

export function Hero() {
  return (
    <section className="relative h-[85vh] md:h-[92vh] min-h-[600px] w-full flex items-center justify-center overflow-hidden">
      {/* Background Video / Image Layer */}
      <div className="absolute inset-0 w-full h-full bg-shell-deep">
        {/* Dark gradient overlay to ensure the white text is readable over any video/image */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-ink/40 z-10" />
        
        {/* Full-bleed background video. 
            NOTE: Place your actual video file at /public/media/video/hero.mp4 
            The poster image serves as the high-quality fallback until the video loads.
            object-[center_15%] ensures the model's face is always in frame. */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-top"
          poster="/media/hero/hero-bride-lake.jpg"
        >
          <source src="/media/video/hero.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Foreground Content */}
      <div className="relative z-20 text-center px-4 max-w-4xl mx-auto flex flex-col items-center mt-20">
        <p className="text-xs md:text-sm tracking-[0.3em] uppercase text-gold-100 mb-6 drop-shadow-md">
          The Bridal Edit
        </p>
        
        <h1 className="font-[family-name:var(--font-display)] text-display-xl md:text-[5.5rem] font-light tracking-display leading-[1.05] text-white mb-8 drop-shadow-lg">
          DRESS FOR
          <br />
          <span className="italic text-gold-100">THE MOMENT</span>
        </h1>
        
        <p className="text-white/90 text-sm md:text-base leading-relaxed mb-10 max-w-lg drop-shadow-md">
          Timeless Indian silhouettes for weddings, celebrations and unforgettable moments — sarees, suits and lehengas made to be seen.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          <Magnetic strength={8}>
            <Link
              href="/collections/new-arrivals"
              className="group relative inline-flex items-center gap-3 overflow-hidden px-10 py-4 text-xs md:text-sm font-medium tracking-[0.2em] text-white transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] bg-wine-600 shadow-[0_0_20px_rgba(233,30,140,0.3)] hover:shadow-[0_0_30px_rgba(233,30,140,0.5)]"
            >
              <span className="relative z-10">SHOP BRIDAL</span>
              <ArrowRight
                size={ICON_SIZE.sm}
                className="relative z-10 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </Magnetic>

          <Link
            href="/collections/new-arrivals"
            className="group inline-flex items-center gap-2 border-b border-white/40 pb-1.5 text-xs md:text-sm tracking-[0.25em] text-white transition-colors hover:border-gold-100 hover:text-gold-100 drop-shadow-md"
          >
            EXPLORE NEW ARRIVALS
            <ArrowRight
              size={ICON_SIZE.sm}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
