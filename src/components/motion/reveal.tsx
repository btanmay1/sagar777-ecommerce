"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Tasteful, consistent scroll-triggered reveal used across the
 * homepage's editorial sections — fade + a small rise, 500–650ms,
 * elegant easing. Deliberately not exported with per-section variants;
 * one shared feel keeps the page reading as a single fashion story
 * rather than a demo of different animation styles. Respects
 * prefers-reduced-motion via globals.css (which zeroes durations
 * globally), so no extra media-query branching is needed here.
 */
const variants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "span";
}) {
  const MotionTag = as === "span" ? motion.span : motion.div;
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={variants}
      transition={{ delay }}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Stagger container: wrap a group of children (e.g. product cards) in
 * this, mark each child with `motion.div variants={staggerItem}`, and
 * they'll enter in sequence rather than all at once.
 */
export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};
