'use client';

import { useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import useSWR from 'swr';
import { Grid3X3, LayoutList, X, SlidersHorizontal } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ProductCard } from '../components/shop/ProductCard';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '38', '40', '42', '44'];
const SORT_OPTIONS = [
  { label: 'Newest First', value: 'createdAt:desc' },
  { label: 'Price: Low to High', value: 'price:asc' },
  { label: 'Price: High to Low', value: 'price:desc' },
  { label: 'Most Popular', value: 'views:desc' },
];

export default function ProductsPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<div className="min-h-screen bg-ivory" />}>
        <ProductsPageClient />
      </Suspense>
      <Footer />
    </>
  );
}

function ProductsPageClient() {
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState('createdAt:desc');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [page, setPage] = useState(1);
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const category = searchParams.get('category') || '';
  const search = searchParams.get('q') || '';

  const params = new URLSearchParams({
    page: page.toString(),
    limit: '20',
    ...(category && { category }),
    ...(search && { search }),
    ...(sort && { sort: sort.split(':')[0], order: sort.split(':')[1] }),
    ...(selectedSizes.length && { sizes: selectedSizes.join(',') }),
    ...(priceRange.min && { minPrice: priceRange.min }),
    ...(priceRange.max && { maxPrice: priceRange.max }),
  });

  const { data, error, isLoading } = useSWR(`/v1/products?${params}`);

  const products = data?.data || [];
  const meta = data?.meta || { total: 0, totalPages: 1 };

  const toggleSize = (size: string) => {
    setSelectedSizes(prev =>
      prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
    );
  };

  const clearFilters = () => {
    setSelectedSizes([]);
    setPriceRange({ min: '', max: '' });
    setSort('createdAt:desc');
    setPage(1);
  };

  const hasFilters = selectedSizes.length > 0 || priceRange.min || priceRange.max;

  return (
      <main className="bg-ivory min-h-screen">
        {/* Page header */}
        <div className="bg-cream-50 border-b border-stone-100">
          <div className="container-luxury py-10">
            <span className="label-caps text-gold-600 block mb-2">
              {category || 'All Products'}
            </span>
            <h1 className="font-serif text-4xl md:text-5xl text-charcoal">
              {search ? `Results for "${search}"` : category ? category.replace(/-/g, ' & ') : 'All Collections'}
            </h1>
            {meta.total > 0 && (
              <p className="font-sans text-sm text-mink mt-2">{meta.total} products</p>
            )}
          </div>
        </div>

        <div className="container-luxury py-8">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="flex items-center gap-2 font-sans text-sm text-charcoal border border-stone-200 px-4 py-2 hover:border-charcoal transition-colors"
            >
              <SlidersHorizontal size={14} />
              Filters
              {hasFilters && (
                <span className="w-4 h-4 bg-charcoal text-ivory text-[9px] rounded-full flex items-center justify-center font-bold">
                  {selectedSizes.length + (priceRange.min ? 1 : 0) + (priceRange.max ? 1 : 0)}
                </span>
              )}
            </button>

            <div className="flex items-center gap-3 ml-auto">
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                className="font-sans text-xs text-charcoal border border-stone-200 px-3 py-2 focus:outline-none focus:border-charcoal bg-transparent"
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>

              <div className="flex border border-stone-200">
                <button
                  onClick={() => setView('grid')}
                  className={`p-2 ${view === 'grid' ? 'bg-charcoal text-ivory' : 'text-stone-400 hover:text-charcoal'}`}
                >
                  <Grid3X3 size={14} />
                </button>
                <button
                  onClick={() => setView('list')}
                  className={`p-2 ${view === 'list' ? 'bg-charcoal text-ivory' : 'text-stone-400 hover:text-charcoal'}`}
                >
                  <LayoutList size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-8">
            {/* Sidebar Filters */}
            {filtersOpen && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="w-56 flex-shrink-0"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="font-sans font-semibold text-xs tracking-widest uppercase text-charcoal">
                      Filters
                    </span>
                    {hasFilters && (
                      <button
                        onClick={clearFilters}
                        className="font-sans text-xs text-gold-600 hover:text-gold-700 flex items-center gap-1"
                      >
                        <X size={10} /> Clear
                      </button>
                    )}
                  </div>

                  {/* Size filter */}
                  <div>
                    <h3 className="label-luxury mb-3">Size</h3>
                    <div className="flex flex-wrap gap-2">
                      {SIZES.map(size => (
                        <button
                          key={size}
                          onClick={() => toggleSize(size)}
                          className={`px-2.5 py-1 border text-xs font-sans transition-all ${
                            selectedSizes.includes(size)
                              ? 'bg-charcoal text-ivory border-charcoal'
                              : 'border-stone-200 text-stone-600 hover:border-charcoal'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price filter */}
                  <div>
                    <h3 className="label-luxury mb-3">Price Range</h3>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Min ₹"
                        value={priceRange.min}
                        onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))}
                        className="input-luxury text-xs py-2 w-full"
                      />
                      <input
                        type="number"
                        placeholder="Max ₹"
                        value={priceRange.max}
                        onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))}
                        className="input-luxury text-xs py-2 w-full"
                      />
                    </div>
                  </div>
                </div>
              </motion.aside>
            )}

            {/* Products */}
            <div className="flex-1 min-w-0">
              {error ? (
                <div className="text-center py-20 border border-stone-100 bg-cream-50">
                  <p className="font-serif text-2xl text-charcoal mb-2">Unable to load products</p>
                  <p className="font-sans text-sm text-mink">Please check the backend connection and try again.</p>
                </div>
              ) : isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="aspect-[3/4] skeleton" />
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-20">
                  <p className="font-serif text-2xl text-charcoal mb-2">No products found</p>
                  <p className="font-sans text-sm text-mink">Try adjusting your filters</p>
                  {hasFilters && (
                    <button onClick={clearFilters} className="btn-secondary mt-6 text-sm">
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className={`grid gap-4 ${
                    view === 'grid'
                      ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                      : 'grid-cols-1 sm:grid-cols-2'
                  }`}>
                    {products.map((product: any, i: number) => (
                      <ProductCard key={product.id} product={product} priority={i < 8} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {meta.totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-12">
                      {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map(p => (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`w-9 h-9 flex items-center justify-center font-sans text-sm border transition-all ${
                            p === page
                              ? 'bg-charcoal text-ivory border-charcoal'
                              : 'border-stone-200 text-charcoal hover:border-charcoal'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
  );
}
