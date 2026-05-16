'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Grid3X3, LayoutList, SlidersHorizontal, X } from 'lucide-react';
import useSWR from 'swr';
import Link from 'next/link';
import { Header } from '../../components/layout/Header';
import { Footer } from '../../components/layout/Footer';
import { ProductCard } from '../../components/shop/ProductCard';
// Use category name from API or derive from slug

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  _count?: { products: number };
}

interface ProductsResponse {
  data: any[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '38', '40', '42', '44'];
const SORT_OPTIONS = [
  { label: 'Newest First', value: 'createdAt:desc' },
  { label: 'Price: Low to High', value: 'price:asc' },
  { label: 'Price: High to Low', value: 'price:desc' },
  { label: 'Most Popular', value: 'views:desc' },
];

interface CategoryDetailPageProps {
  params: {
    slug: string;
  };
}

export default function CategoryDetailPage({ params }: CategoryDetailPageProps) {
  const { slug } = params;
  const [sortBy, setSortBy] = useState('createdAt:desc');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { data: category, error: catError, isLoading: catLoading } = useSWR<Category>(`/v1/categories/${slug}`);

  const productUrl = useMemo(() => {
    const [sort, order] = sortBy.split(':');
    const params = new URLSearchParams({
      category: slug,
      page: '1',
      limit: '48',
      sort,
      order,
    });
    selectedSizes.forEach(size => params.append('sizes', size));
    if (priceRange.min) params.set('minPrice', priceRange.min);
    if (priceRange.max) params.set('maxPrice', priceRange.max);
    return `/v1/products?${params.toString()}`;
  }, [slug, sortBy, selectedSizes, priceRange.min, priceRange.max]);

  const { data: productsResponse, error: prodError, isLoading: prodLoading } = useSWR<ProductsResponse>(
    category ? productUrl : null,
  );

  const isLoading = catLoading || prodLoading;
  const error = catError || prodError;
  const products = productsResponse?.data || [];
  const total = productsResponse?.meta?.total || 0;
  const hasFilters = selectedSizes.length > 0 || priceRange.min || priceRange.max;

  const toggleSize = (size: string) => {
    setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
  };

  const clearFilters = () => {
    setSelectedSizes([]);
    setPriceRange({ min: '', max: '' });
  };

  if (!catLoading && !category) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-ivory flex items-center justify-center">
          <div className="text-center py-20 px-6">
            <h1 className="font-serif text-5xl md:text-6xl text-charcoal mb-4">Category not found</h1>
            <p className="font-sans text-sm text-mink mb-8">This category does not exist.</p>
            <Link href="/categories" className="btn-primary inline-block">
              Browse Categories
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-ivory">
        <section className="bg-cream-50 py-12 md:py-16 border-b border-stone-100">
          <div className="container-luxury">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <span className="label-caps text-gold-600">Shop by Category</span>
              <h1 className="font-serif text-5xl md:text-6xl text-charcoal capitalize">
                {category?.name || slug.replace(/-/g, ' ')}
              </h1>
              <p className="font-sans text-lg text-mink max-w-2xl">
                {category?.description || `Shop ${slug.replace(/-/g, ' ')} selected for fit, fabric, and everyday polish.`}
              </p>
              {!isLoading && !error && (
                <p className="font-sans text-sm text-mink">{total} products available</p>
              )}
            </motion.div>
          </div>
        </section>

        <div className="container-luxury py-10">
          <div className="flex items-center justify-between gap-4 mb-8">
            <button
              onClick={() => setMobileFiltersOpen(prev => !prev)}
              className="btn-secondary flex items-center gap-2 text-xs"
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>
            <div className="flex items-center gap-3 ml-auto">
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-luxury text-xs py-2">
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <div className="flex border border-stone-200">
                <button onClick={() => setViewMode('grid')} className={`p-2 ${viewMode === 'grid' ? 'bg-charcoal text-ivory' : 'text-stone-400 hover:text-charcoal'}`}>
                  <Grid3X3 size={16} />
                </button>
                <button onClick={() => setViewMode('list')} className={`p-2 ${viewMode === 'list' ? 'bg-charcoal text-ivory' : 'text-stone-400 hover:text-charcoal'}`}>
                  <LayoutList size={16} />
                </button>
              </div>
            </div>
          </div>

          {mobileFiltersOpen && (
            <motion.aside initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-8 border border-stone-100 bg-cream-50 p-5">
              <div className="flex items-center justify-between mb-5">
                <span className="label-caps text-charcoal">Refine</span>
                {hasFilters && (
                  <button onClick={clearFilters} className="font-sans text-xs text-gold-600 flex items-center gap-1">
                    <X size={12} /> Clear
                  </button>
                )}
              </div>
              <div className="grid md:grid-cols-[1fr_240px] gap-6">
                <div>
                  <h3 className="label-luxury mb-3">Size</h3>
                  <div className="flex flex-wrap gap-2">
                    {SIZES.map(size => (
                      <button
                        key={size}
                        onClick={() => toggleSize(size)}
                        className={`px-3 py-2 border text-xs font-sans transition-all ${selectedSizes.includes(size) ? 'bg-charcoal text-ivory border-charcoal' : 'border-stone-200 text-stone-600 hover:border-charcoal'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="label-luxury mb-3">Price Range</h3>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Min" value={priceRange.min} onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))} className="input-luxury text-xs py-2 w-full" />
                    <input type="number" placeholder="Max" value={priceRange.max} onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))} className="input-luxury text-xs py-2 w-full" />
                  </div>
                </div>
              </div>
            </motion.aside>
          )}

          {error ? (
            <div className="text-center py-20 border border-stone-100 bg-cream-50">
              <p className="font-serif text-2xl text-charcoal mb-2">Unable to load this category</p>
              <p className="font-sans text-sm text-mink">Please check the backend connection and try again.</p>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] skeleton" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 border border-stone-100 bg-cream-50">
              <p className="font-serif text-2xl text-charcoal mb-2">No products found</p>
              <p className="font-sans text-sm text-mink">Try adjusting filters or browse another menswear category.</p>
              {hasFilters && <button onClick={clearFilters} className="btn-secondary mt-6 text-sm">Clear Filters</button>}
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6' : 'grid grid-cols-1 sm:grid-cols-2 gap-5'}>
              {products.map((product, idx) => (
                <ProductCard key={product.id} product={product} priority={idx < 8} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
