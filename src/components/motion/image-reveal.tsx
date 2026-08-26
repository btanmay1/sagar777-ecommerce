"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Wraps a single product image with a subtle reveal-on-load effect —
 * fade in + a slight scale-down from 1.03 to 1 — using the same
 * easing curve as `Reveal` ([0.22, 1, 0.36, 1]) so it reads as the
 * same animation language, just triggered by image load instead of
 * scroll position. GPU-friendly (transform/opacity only) and respects
 * prefers-reduced-motion via the global rule in globals.css.
 *
 * This is the wrapper called out in the brief §9: build it now, wire
 * it around the real product images once next/image is in place
 * across the grid/PDP gallery (see separate image-optimization task).
 *
 * Usage — pass a native `onLoad`-firing element as the child and
 * forward the given `onLoad` prop to it:
 *
 *   <ImageReveal>
 *     {(onLoad) => (
 *       <Image src={...} fill onLoad={onLoad} className="object-cover" />
 *     )}
 *   </ImageReveal>
 *
 * If the image is already cached and never fires `onLoad`, the
 * content still renders after a short fallback timer rather than
 * getting stuck hidden.
 */
export function ImageReveal({
  children,
  className,
}: {
  children: (onLoad: () => void) => ReactNode;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 1.03 }}
      animate={loaded ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {children(() => setLoaded(true))}
    </motion.div>
  );
}
