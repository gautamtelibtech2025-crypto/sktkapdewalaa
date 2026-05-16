'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Clock, Phone, ArrowRight } from 'lucide-react';

const STORES = [
  {
    name: 'SKT Bhinder',
    slug: 'skt-bhinder',
    tagline: 'Our Flagship Store',
    address: 'Main Bazaar, Bhinder, Rajasthan — 313603',
    phone: '+91 98765 43210',
    hours: 'Mon–Sun: 10am – 8pm',
    image: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=900&q=85',
    isOnline: false,
  },
  {
    name: 'SKT Udaipur',
    slug: 'skt-udaipur',
    tagline: 'City of Lakes Showroom',
    address: 'Hiran Magri, Udaipur, Rajasthan — 313001',
    phone: '+91 98765 43211',
    hours: 'Mon–Sun: 10am – 9pm',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=85',
    isOnline: false,
  },
  {
    name: 'SKT Commerce',
    slug: 'skt-commerce',
    tagline: 'Shop Online — Ships Pan India',
    address: 'Delivery across all states within 3–7 days',
    phone: '+91 98765 43212',
    hours: '24 / 7 Online',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=900&q=85',
    isOnline: true,
  },
];

export function StoreSection() {
  return (
    <section className="section-padding bg-ivory">
      <div className="container-luxury">
        <div className="text-center mb-14">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="label-caps text-gold-600 block mb-3"
          >
            Visit Us
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="heading-section text-5xl md:text-6xl"
          >
            Our <em className="text-gold-500">Stores</em>
          </motion.h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {STORES.map((store, i) => (
            <motion.div
              key={store.slug}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="group"
            >
              <Link href={`/stores/${store.slug}`} className="block">
                <div className="relative aspect-[4/3] overflow-hidden bg-cream-100 mb-5">
                  <Image
                    src={store.image}
                    alt={store.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    unoptimized
                  />
                  {store.isOnline && (
                    <div className="absolute top-4 left-4">
                      <span className="badge-new">Online Store</span>
                    </div>
                  )}
                </div>

                <span className="label-caps text-gold-600">{store.tagline}</span>
                <h3 className="font-serif text-2xl text-charcoal mt-2 mb-3 group-hover:text-gold-600 transition-colors">
                  {store.name}
                </h3>

                <div className="space-y-2 text-sm font-sans text-stone-500">
                  <div className="flex gap-2">
                    <MapPin size={14} className="text-mink flex-shrink-0 mt-0.5" />
                    <span>{store.address}</span>
                  </div>
                  <div className="flex gap-2">
                    <Clock size={14} className="text-mink flex-shrink-0 mt-0.5" />
                    <span>{store.hours}</span>
                  </div>
                  <div className="flex gap-2">
                    <Phone size={14} className="text-mink flex-shrink-0 mt-0.5" />
                    <span>{store.phone}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 font-sans text-xs text-gold-600 tracking-widest uppercase">
                  View Store
                  <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
