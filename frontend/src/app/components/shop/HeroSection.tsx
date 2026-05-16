'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronDown } from 'lucide-react';

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1800&q=90',
    heading: 'Premium',
    subheading: 'Menswear',
    tagline: 'Tailored shirts, elevated casuals, and occasion wear with a sharper point of view.',
    cta: 'Shop Menswear',
    ctaHref: '/products',
  },
  {
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e1?w=1800&q=90',
    heading: 'Tailored for',
    subheading: 'Everyday',
    tagline: 'Crisp fabrics, disciplined cuts, and comfort that holds its shape.',
    cta: 'New Arrivals',
    ctaHref: '/products?sort=createdAt',
  },
  {
    image: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=1800&q=90',
    heading: 'Occasion',
    subheading: 'Ready',
    tagline: 'Kurtas, sherwanis, blazers, and jackets built for memorable entrances.',
    cta: 'Shop Ethnic',
    ctaHref: '/categories/ethnic-wear',
  },
];

export function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isAnimating) {
        setCurrentSlide(prev => (prev + 1) % SLIDES.length);
      }
    }, 6000);
    return () => clearInterval(interval);
  }, [isAnimating]);

  const slide = SLIDES[currentSlide];

  const imageVariants = {
    enter: { scale: 1.1, opacity: 0 },
    center: {
      scale: 1,
      opacity: 1,
      transition: { duration: 1.2, ease: [0.25, 0.1, 0.25, 1] as any },
    },
    exit: { scale: 0.97, opacity: 0, transition: { duration: 0.6 } },
  };

  const textVariants = {
    enter: { opacity: 0, y: 40 },
    center: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.25, 0.1, 0.25, 1] as any, delay: 0.3 },
    },
    exit: { opacity: 0, y: -20, transition: { duration: 0.4 } },
  };

  return (
    <section className="relative h-screen min-h-[600px] max-h-[1000px] overflow-hidden bg-charcoal">
      {/* Slides */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          variants={imageVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0"
          onAnimationStart={() => setIsAnimating(true)}
          onAnimationComplete={() => setIsAnimating(false)}
        >
          <motion.div className="absolute inset-0 scale-110">
            <div className="relative h-full w-full">
              <Image
                src={slide.image}
                alt={slide.heading}
                fill
                priority={currentSlide === 0}
                className="object-cover"
                quality={90}
                unoptimized
              />
            </div>
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/70 via-charcoal/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/50 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <motion.div className="absolute inset-0 flex items-center">
        <div className="container-luxury w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              variants={textVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="max-w-2xl"
            >
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="flex items-center gap-3 mb-6"
              >
                <div className="h-px w-12 bg-gold-400" />
                <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-gold-400">
                  SKT KAPDEWALA
                </span>
              </motion.div>

              <h1 className="font-display font-bold text-ivory leading-[0.9] mb-2">
                <motion.span
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.7 }}
                  className="block text-6xl md:text-8xl lg:text-9xl"
                >
                  {slide.heading}
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55, duration: 0.7 }}
                  className="block text-6xl md:text-8xl lg:text-9xl italic text-gold-400"
                >
                  {slide.subheading}
                </motion.span>
              </h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                className="font-sans text-ivory/70 text-lg mt-6 mb-10 font-light tracking-wide max-w-md"
              >
                {slide.tagline}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.6 }}
                className="flex items-center gap-4 flex-wrap"
              >
                <Link
                  href={slide.ctaHref}
                  className="group inline-flex items-center gap-3 px-8 py-4 bg-gold-500 text-charcoal font-sans font-semibold text-sm tracking-[0.12em] uppercase hover:bg-gold-400 transition-colors duration-300"
                >
                  {slide.cta}
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </Link>
                <Link
                  href="/stores"
                  className="inline-flex items-center gap-2 font-sans text-sm text-ivory/80 tracking-[0.08em] uppercase hover:text-gold-400 transition-colors border border-ivory/30 px-6 py-4 hover:border-gold-400"
                >
                  Our Stores
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentSlide(i)}
            className={`transition-all duration-500 ${
              i === currentSlide
                ? 'w-10 h-0.5 bg-gold-400'
                : 'w-4 h-0.5 bg-ivory/40 hover:bg-ivory/60'
            }`}
          />
        ))}
      </div>

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 right-8 flex flex-col items-center gap-2 z-10"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <ChevronDown size={16} className="text-ivory/50" />
        </motion.div>
      </motion.div>

      {/* Slide numbers */}
      <div className="absolute top-1/2 right-8 -translate-y-1/2 flex-col gap-3 z-10 hidden lg:flex">
        {['01', '02', '03'].map((num, i) => (
          <button
            key={num}
            onClick={() => setCurrentSlide(i)}
            className={`font-mono text-xs transition-all duration-300 ${
              i === currentSlide ? 'text-gold-400' : 'text-ivory/30 hover:text-ivory/60'
            }`}
          >
            {num}
          </button>
        ))}
      </div>
    </section>
  );
}
