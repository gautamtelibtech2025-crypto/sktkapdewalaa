'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import useSWR from 'swr';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ArrowRight } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  _count?: {
    products: number;
  };
}

export default function CategoriesPage() {
  const { data: categories, error, isLoading } = useSWR<Category[]>('/v1/categories');

  if (isLoading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-ivory">
          <div className="container-luxury py-12">
            <div className="h-16 w-1/2 skeleton mb-12" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="aspect-square skeleton" />
              ))}
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-ivory flex items-center justify-center">
          <div className="text-center py-20">
            <p className="font-serif text-2xl text-charcoal mb-2">Unable to load categories</p>
            <p className="font-sans text-sm text-mink mb-8">Please try again later</p>
            <a href="/" className="btn-primary inline-block">
              Back to Home
            </a>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const categoryList = categories || [];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-ivory">
        {/* Header */}
        <section className="bg-cream-50 py-12 md:py-16">
          <div className="container-luxury">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <h1 className="font-serif text-5xl md:text-6xl text-charcoal">
                Browse Categories
              </h1>
              <p className="font-sans text-lg text-mink max-w-2xl">
                Discover our premium collection of menswear, curated with the finest fabrics and craftsmanship.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="container-luxury py-16">
          {categoryList.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-serif text-2xl text-charcoal mb-2">No categories available</p>
              <p className="font-sans text-sm text-mink mb-8">Please check back soon</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categoryList.map((category, idx) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Link href={`/categories/${category.slug}`}>
                    <div className="group overflow-hidden cursor-pointer">
                      {/* Image Container */}
                      <div className="aspect-square bg-cream-100 overflow-hidden mb-4 relative">
                        {category.image ? (
                          <Image
                            src={category.image}
                            alt={category.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-mink">
                            <span className="text-sm">No image</span>
                          </div>
                        )}
                        
                        {/* Overlay with product count */}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end">
                          <div className="w-full p-4 bg-gradient-to-t from-black/60 to-transparent text-ivory transform translate-y-4 group-hover:translate-y-0 transition-transform">
                            <p className="font-sans text-xs opacity-80">
                              {category._count?.products || 0} products
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="space-y-2">
                        <h3 className="font-serif text-2xl text-charcoal group-hover:text-gold-600 transition">
                          {category.name}
                        </h3>
                        {category.description && (
                          <p className="font-sans text-sm text-mink line-clamp-2">
                            {category.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-gold-600 font-sans text-sm font-semibold pt-2">
                          Explore
                          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Featured Info */}
        <section className="bg-cream-50 py-12">
          <div className="container-luxury">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-12 h-12 bg-gold-600 text-ivory rounded-full flex items-center justify-center mx-auto mb-4 font-serif text-xl">
                  ✓
                </div>
                <h3 className="font-serif text-lg text-charcoal mb-2">Premium Quality</h3>
                <p className="font-sans text-sm text-mink">
                  Handcrafted with the finest materials and traditional techniques
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gold-600 text-ivory rounded-full flex items-center justify-center mx-auto mb-4 font-serif text-xl">
                  ◆
                </div>
                <h3 className="font-serif text-lg text-charcoal mb-2">Authentic Design</h3>
                <p className="font-sans text-sm text-mink">
                  Inspired by Rajasthani heritage and contemporary aesthetics
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gold-600 text-ivory rounded-full flex items-center justify-center mx-auto mb-4 font-serif text-xl">
                  ♦
                </div>
                <h3 className="font-serif text-lg text-charcoal mb-2">Timeless Elegance</h3>
                <p className="font-sans text-sm text-mink">
                  Pieces that transcend seasons and celebrate individuality
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
