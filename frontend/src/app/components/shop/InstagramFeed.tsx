'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

const INSTAGRAM_POSTS = [
  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80',
  'https://images.unsplash.com/photo-1583391733956-6c78276477e1?w=400&q=80',
  'https://images.unsplash.com/photo-1610172235113-cf26d4bc9ef8?w=400&q=80',
  'https://images.unsplash.com/photo-1620033977865-d77b1451400d?w=400&q=80',
  'https://images.unsplash.com/photo-1558171813-0b5f6deaeb5a?w=400&q=80',
  'https://images.unsplash.com/photo-1594938298603-c8148c4b4ac7?w=400&q=80',
];

export function InstagramFeed() {
  return (
    <section className="py-16 bg-ivory">
      <div className="container-luxury">
        <div className="text-center mb-10">
          <span className="label-caps text-mink block mb-2">Follow Our Journey</span>
          <a
            href="https://instagram.com/sktkapdewala"
            target="_blank"
            rel="noopener noreferrer"
            className="font-serif text-2xl text-charcoal hover:text-gold-600 transition-colors"
          >
            @sktkapdewala
          </a>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-1.5">
          {INSTAGRAM_POSTS.map((img, i) => (
            <motion.a
              key={i}
              href="https://instagram.com/sktkapdewala"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group relative block aspect-square overflow-hidden bg-cream-100"
            >
              <Image
                src={img}
                alt="SKT KAPDEWALA Instagram"
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                sizes="(max-width: 768px) 33vw, 16vw"
                unoptimized
              />
              <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/30 transition-colors duration-300 flex items-center justify-center">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="1.5"
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
