'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import useSWR from 'swr';

interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string;
  _count?: { products: number };
}

export function CategoryGrid() {
  const { data: categories, isLoading } = useSWR<Category[]>('/v1/categories');
  const categoryList = (categories || []).slice(0, 5) || [];

  return (
    <section className="section-padding bg-cream-50 relative overflow-hidden">
      {/* Background detail */}
      <div className="absolute top-0 right-0 w-1/2 h-full opacity-[0.03] pointer-events-none">
        <div className="w-full h-full bg-grain" />
      </div>

      <div className="container-luxury">
        <div className="text-center mb-14">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="label-caps text-gold-600 block mb-3"
          >
            Browse by Category
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="heading-section text-5xl md:text-6xl"
          >
            Shop the <em className="text-gold-500">Collection</em>
          </motion.h2>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 auto-rows-[240px] md:auto-rows-[280px]">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton rounded" />
            ))}
          </div>
        ) : categoryList.length === 0 ? (
          <div className="text-center py-12">
            <p className="font-sans text-mink">No categories available</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 auto-rows-[240px] md:auto-rows-[280px]">
            {/* Large featured category */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="col-span-2 lg:col-span-2 row-span-2"
            >
              <CategoryCard category={categoryList[0]} large />
            </motion.div>

            {/* Other categories */}
            {categoryList.slice(1).map((cat, i) => (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i + 1) * 0.1 }}
              >
                <CategoryCard category={cat} />
              </motion.div>
            ))}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="text-center mt-12"
        >
          <Link
            href="/categories"
            className="btn-secondary inline-flex items-center gap-2 group"
          >
            View All
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

interface CategoryCardProps {
  category: Category;
  large?: boolean;
}

function CategoryCard({ category, large = false }: CategoryCardProps) {
  return (
    <Link href={`/categories/${category.slug}`} className="group block relative overflow-hidden h-full bg-cream-200">
      {category.image && (
        <Image
          src={category.image}
          alt={category.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes={large ? '(max-width: 768px) 100vw, 50vw' : '(max-width: 768px) 50vw, 25vw'}
          unoptimized
        />
      )}
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/10 to-transparent" />

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
        <p className="font-sans text-[10px] tracking-[0.2em] uppercase text-gold-400 mb-1">
          {category._count?.products ? `${category._count.products} Products` : 'Shop now'}
        </p>
        <h3 className={`font-serif text-ivory leading-tight ${large ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl'}`}>
          {category.name}
        </h3>
        <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="h-px w-6 bg-gold-400" />
          <span className="font-sans text-xs text-gold-400 tracking-widest uppercase">Explore</span>
        </div>
      </div>
    </Link>
  );
}
