/**
 * Barely-there festive light effect for the hero: a handful of tiny
 * warm points that drift and pulse, like distant diya flames or bokeh
 * from festive lighting just out of frame. Pure CSS animation on inline
 * SVG circles — no canvas, no video, no heavy particle library, and it
 * respects prefers-reduced-motion globally (globals.css zeroes all
 * animation durations under that media query).
 */
const points = [
  { cx: "12%", cy: "22%", r: 2.2, delay: "0s", dur: "drift-slow" },
  { cx: "24%", cy: "68%", r: 1.6, delay: "1.4s", dur: "drift-slower" },
  { cx: "42%", cy: "14%", r: 1.4, delay: "2.1s", dur: "drift-slow" },
  { cx: "78%", cy: "30%", r: 2, delay: "0.6s", dur: "drift-slower" },
  { cx: "88%", cy: "64%", r: 1.8, delay: "2.8s", dur: "drift-slow" },
  { cx: "63%", cy: "82%", r: 1.4, delay: "1.9s", dur: "drift-slower" },
  { cx: "34%", cy: "88%", r: 1.2, delay: "3.4s", dur: "drift-slow" },
];

export function FestiveLight({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <radialGradient id="sagar-spark" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--sagar-champagne)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--sagar-antique-gold)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.cx}
            cy={p.cy}
            r={p.r}
            fill="url(#sagar-spark)"
            style={{
              animation: `${p.dur === "drift-slow" ? "drift-float 11s" : "drift-float 15s"} ease-in-out infinite`,
              animationDelay: p.delay,
              transformOrigin: "center",
              transformBox: "fill-box",
            }}
          />
        ))}
      </svg>
    </div>
  );
}
