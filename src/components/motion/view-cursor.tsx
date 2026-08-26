"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * Small "View" label that follows the cursor over a product image,
 * in the manner of editorial fashion sites. Desktop/pointer-fine
 * only — never attaches on touch devices, and simply renders nothing
 * there. Purely decorative (transform/opacity), sits inside whatever
 * `relative overflow-hidden` container the caller already has.
 */
export function ViewCursor({ label = "View" }: { label?: string }) {
  const [supported, setSupported] = useState(false);
  const [visible, setVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 30, mass: 0.3 });
  const springY = useSpring(y, { stiffness: 300, damping: 30, mass: 0.3 });

  // Detecting pointer support is inherently a read from an external
  // platform API (matchMedia) that only exists client-side, so this
  // can't be a lazy useState initializer without risking an SSR/
  // client hydration mismatch — the effect + setState here is correct.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time platform capability check, not a cascading re-render loop
    setSupported(window.matchMedia("(pointer: fine)").matches);
  }, []);

  useEffect(() => {
    if (!supported) return;
    // Parent is the nearest positioned image container the caller
    // already renders (aspect-[4/5] card frame) — walk up one level.
    const el = containerRef.current?.parentElement;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      x.set(e.clientX - rect.left);
      y.set(e.clientY - rect.top);
    };
    const onEnter = () => setVisible(true);
    const onLeave = () => setVisible(false);

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [supported, x, y]);

  if (!supported) return null;

  return (
    <motion.span
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-20 -translate-x-1/2 -translate-y-1/2 bg-shell/95 px-3 py-1.5 text-[10px] font-medium uppercase tracking-eyebrow text-ink"
      style={{ x: springX, y: springY }}
      initial={false}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.85 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      {label}
    </motion.span>
  );
}
