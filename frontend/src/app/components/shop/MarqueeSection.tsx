'use client';

const MARQUEE_ITEMS = [
  'New Arrivals',
  '*',
  'Tailored Shirts',
  '*',
  'Kurtas & Sherwanis',
  '*',
  'Blazers & Jackets',
  '*',
  'Premium Fabrics',
  '*',
  'Store Pickup Available',
  '*',
  'Free Shipping Rs.999+',
  '*',
];

export function MarqueeSection() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="bg-charcoal py-4 overflow-hidden border-y border-ivory/10">
      <div className="marquee-container">
        <div className="marquee-track">
          {items.map((item, i) => (
            <span
              key={i}
              className={`px-6 font-sans text-xs tracking-[0.2em] uppercase whitespace-nowrap ${
                item === '*' ? 'text-gold-400' : 'text-ivory/70'
              }`}
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
