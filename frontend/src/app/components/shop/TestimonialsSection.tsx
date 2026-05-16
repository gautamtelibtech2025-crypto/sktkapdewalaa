'use client';

import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Aarav Sharma',
    location: 'Udaipur',
    rating: 5,
    text: 'The shirt fabric feels substantial without being heavy, and the finish is cleaner than anything I have bought locally. It looks sharp all day.',
    product: 'Premium Oxford Shirt',
  },
  {
    name: 'Rahul Mehta',
    location: 'Jaipur',
    rating: 5,
    text: 'Ordered a sherwani for my wedding and it was beyond my expectations. The embroidery work, the fit, everything was perfect.',
    product: 'Royal Sherwani Set',
  },
  {
    name: 'Karan Rajput',
    location: 'Mumbai',
    rating: 5,
    text: 'Fast delivery, beautiful packaging, and the blazer fit perfectly out of the box. SKT brings refined menswear to my doorstep.',
    product: 'Tailored Evening Blazer',
  },
  {
    name: 'Vikram Singh',
    location: 'Delhi',
    rating: 5,
    text: 'Bought a kurta set for Diwali and received so many compliments. The colour is rich, the fit is perfect, and the fabric is breathable.',
    product: 'Festive Kurta Set',
  },
];

export function TestimonialsSection() {
  return (
    <section className="section-padding bg-parchment relative overflow-hidden">
      <div className="absolute top-0 left-0 w-64 h-64 opacity-5 pointer-events-none">
        <Quote size={256} className="text-gold-500" />
      </div>

      <div className="container-luxury">
        <div className="text-center mb-14">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="label-caps text-gold-600 block mb-3"
          >
            What Our Customers Say
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="heading-section text-5xl md:text-6xl"
          >
            Trusted by <em className="text-gold-500">Modern Men</em>
          </motion.h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-ivory p-6 border border-stone-100 shadow-luxury"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} size={12} className="text-gold-500 fill-gold-500" />
                ))}
              </div>
              <p className="font-serif text-base text-charcoal leading-relaxed mb-5 italic">
                "{t.text}"
              </p>
              <div>
                <p className="font-sans font-medium text-sm text-charcoal">{t.name}</p>
                <p className="font-sans text-xs text-mink">{t.location}</p>
                <p className="font-sans text-[10px] tracking-wide text-gold-600 mt-1">{t.product}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
