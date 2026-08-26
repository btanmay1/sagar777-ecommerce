export function TrustStrip() {
  const items = [
    "✦ Handcrafted with Love",
    "✦ Free Shipping Across India",
    "✦ 7-Day Easy Returns",
    "✦ Quality Checked",
    "✦ Secure Payments",
    "✦ Premium Fabrics",
    "✦ Made in India",
    "✦ Trusted by 10,000+ Customers",
  ];

  // Duplicate for seamless loop
  const doubled = [...items, ...items];

  return (
    <section className="bg-shell-deep border-y border-ink/5 overflow-hidden py-4">
      <div className="flex animate-[marquee_40s_linear_infinite] whitespace-nowrap">
        {doubled.map((item, i) => (
          <span
            key={i}
            className="mx-8 text-xs tracking-[0.2em] uppercase text-ink-soft/70 font-medium shrink-0"
          >
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}
