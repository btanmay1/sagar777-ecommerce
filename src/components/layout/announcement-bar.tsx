"use client";

import { useEffect, useState } from "react";

// Only ever put claims here that are actually true for the business —
// swap/trim freely, but every line needs to be real (per brief §9/§39).
const MESSAGES = [
  "THE FESTIVE EDIT IS HERE · SHOP NOW",
  "NEW WEDDING COLLECTION JUST DROPPED",
  "COMPLIMENTARY SHIPPING ACROSS INDIA",
  "7-DAY EASY RETURNS ON EVERY ORDER",
];

/**
 * Bright magenta promotional band — the first brand-color moment a
 * visitor sees, directly above the ivory header. Rotates a short set
 * of true promotional messages with a slow, minimal crossfade and a
 * single gold shimmer pass; respects prefers-reduced-motion via the
 * global rule in globals.css (the rotation interval itself still
 * advances, only the animated transitions are shortened).
 */
export function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % MESSAGES.length);
    }, 4200);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      className="relative overflow-hidden text-center text-[11px] md:text-xs font-medium tracking-[0.2em] uppercase py-2.5 px-4 text-white"
      style={{ background: "var(--surface-magenta-band)" }}
    >
      <span key={index} className="relative z-10 inline-block animate-[sagar-panel-in-top_260ms_ease-out]">
        {MESSAGES[index]}
      </span>
      <div className="sagar-shimmer" />
    </div>
  );
}
