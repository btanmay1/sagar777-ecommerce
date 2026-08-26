"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Wraps every route's content so navigation (e.g. collection → PDP)
 * gets a brief, consistent cross-fade instead of an abrupt cut.
 * Deliberately short (200ms) and opacity-only — fast enough not to
 * cost perceived performance, GPU-friendly, and collapses to
 * near-instant under prefers-reduced-motion via the global rule in
 * globals.css.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
